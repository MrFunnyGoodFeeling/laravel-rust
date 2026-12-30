use laravel::auth::{Auth, EmailVerification};
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Role, User};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProfile {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = user))]
    email: String,
}

#[laravel::input]
#[validate(authenticated, form = "deleteAccount")]
pub struct DeleteAccount {
    #[validate(required, current_password)]
    password: Password,
}

pub async fn edit() -> Page {
    inertia::render("Profile/Edit", props! {})
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    verification: EmailVerification<User>,
    Valid(form): Valid<UpdateProfile>,
) -> laravel::Result<Redirect> {
    if form.email == user.email {
        update!(user { name: &form.name }).await?;

        return Ok(Redirect::back().with("status", "Profile updated."));
    }

    let role = if user.is_admin() { Role::Admin } else { Role::Guest };

    update!(user {
        name: &form.name,
        email: &form.email,
        email_verified_at: None,
        role,
    })
    .await?;

    verification.send_link(&user).await?;

    Ok(Redirect::back().with("status", "Profile updated. Check your inbox to verify your new email."))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    auth: Auth<User>,
    inertia: Inertia,
    Valid(_): Valid<DeleteAccount>,
) -> laravel::Result<Redirect> {
    if user.is_last_admin().await? && User::query().count().await? > 1 {
        return Ok(Redirect::back().with(
            "status",
            "You're the only admin. Make someone else an admin before deleting your account.",
        ));
    }

    auth.logout().await?;

    inertia.clear_history();

    user.delete().await?;

    Ok(Redirect::to("/"))
}
