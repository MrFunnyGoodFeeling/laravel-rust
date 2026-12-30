use laravel::auth::{Authenticatable, MustVerifyEmail, RememberToken, policy};
use laravel::db;
use laravel::hash::{Password, PasswordHash};
use laravel::mail::Address;
use laravel::model::{Faker, IntoCreate, create, factory, model, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[model]
#[derive(Authenticatable, MustVerifyEmail)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[default]
    pub role: Role,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

/// Guests are registered users who haven't confirmed their email yet.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Role {
    Guest,
    Member,
    Admin,
}

impl User {
    /// Create an account, making the application's first user a verified admin.
    pub async fn register(name: &str, email: &str, password: &Password) -> laravel::Result<User> {
        db::transaction(async |_| {
            let is_first = !User::query().exists().await?;
            let role = if is_first { Role::Admin } else { Role::Guest };
            let email_verified_at = is_first.then(laravel::now);

            create!(User {
                name,
                email,
                email_verified_at,
                password,
                role
            })
            .await
        })
        .await
    }

    pub async fn promote_guest(&mut self) -> laravel::Result<()> {
        if self.role == Role::Guest {
            update!(self { role: Role::Member }).await?;
        }

        Ok(())
    }

    pub fn is_admin(&self) -> bool {
        self.role == Role::Admin
    }

    /// The role this user has when they aren't an admin.
    pub fn standard_role(&self) -> Role {
        if self.has_verified_email() {
            Role::Member
        } else {
            Role::Guest
        }
    }

    pub async fn is_last_admin(&self) -> laravel::Result<bool> {
        if !self.is_admin() {
            return Ok(false);
        }

        let has_other_admins = User::query()
            .filter(User::role.eq(Role::Admin) & User::id.ne(self.id))
            .exists()
            .await?;

        Ok(!has_other_admins)
    }
}

impl From<&User> for Address {
    fn from(user: &User) -> Self {
        Address::new(&user.email).with_name(&user.name)
    }
}

pub struct UserPolicy;

#[policy]
impl UserPolicy {
    pub fn view_any(user: &User) -> bool {
        user.is_admin()
    }

    pub fn update_role(user: &User, target: &User) -> bool {
        user.is_admin() && user.id != target.id
    }

    pub fn delete(user: &User, target: &User) -> bool {
        user.is_admin() && user.id != target.id
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
            role: Role::Member,
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>).role(Role::Guest))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.role(Role::Admin))
    }
}
