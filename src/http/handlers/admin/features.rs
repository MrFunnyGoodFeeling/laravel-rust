use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{User, UserPolicy};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(UserPolicy::view_any, ()).await?;

    Ok(inertia::render("Admin/Features/Index", props! {}))
}
