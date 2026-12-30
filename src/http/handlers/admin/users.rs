use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Role, User, UserPolicy};

#[laravel::query]
#[derive(Serialize)]
pub struct UserFilters {
    #[validate(max_length(100))]
    search: Option<String>,
    role: Option<Role>,
}

#[laravel::input]
#[validate(authorize(UserPolicy::update_role, route))]
pub struct UpdateRole {
    role: Role,
}

pub async fn index(user: Authenticated<User>, Query(filters): Query<UserFilters>) -> laravel::Result<Page> {
    user.authorize(UserPolicy::view_any, ()).await?;

    let users = User::query()
        .when_some(filters.search.as_deref(), |query, search| {
            query.filter(User::name.contains(search) | User::email.contains(search))
        })
        .when_some(filters.role, |query, role| query.filter(User::role.eq(role)))
        .latest(User::created_at)
        .order_by(User::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    Ok(inertia::render("Admin/Users/Index", props! { users, filters }))
}

pub async fn update(mut user: User, Valid(form): Valid<UpdateRole>) -> laravel::Result<Redirect> {
    if form.role != Role::Admin && form.role != user.standard_role() {
        invalid!(role => "Guests become members by confirming their email.");
    }

    update!(user { role: form.role }).await?;

    Ok(Redirect::back().with("status", format!("{}'s role was updated.", user.name)))
}

pub async fn destroy(Authenticated(admin): Authenticated<User>, user: User) -> laravel::Result<Redirect> {
    admin.authorize(UserPolicy::delete, &user).await?;

    let status = format!("{}'s account was deleted.", user.name);

    user.delete().await?;

    Ok(Redirect::back().with("status", status))
}
