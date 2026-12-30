use laravel::auth::{EmailVerification, InvalidVerificationLink, MustVerifyEmail};
use laravel::inertia::{self, props};
use laravel::prelude::*;
use laravel::url::InvalidSignature;

use crate::http::handlers::dashboard;
use crate::models::User;

#[laravel::auth::page(verification_notice)]
pub async fn create(user: Authenticated<User>) -> Response {
    if user.has_verified_email() {
        return Redirect::intended(dashboard::show, ()).into_response();
    }

    inertia::render("Auth/VerifyEmail", props! {}).into_response()
}

pub async fn store(user: Authenticated<User>, verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    if user.has_verified_email() {
        return Ok(Redirect::intended(dashboard::show, ()));
    }

    verification.send_link(&user).await?;

    Ok(Redirect::back().with("status", "We've sent you a new verification link."))
}

#[laravel::auth::page(verify_email)]
pub async fn update(verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    let mut user = match verification.verify().await {
        Ok(user) => user,
        Err(error) if error.is::<InvalidSignature>() || error.is::<InvalidVerificationLink>() => {
            return Ok(redirect!(create).with(
                "status",
                "That verification link has expired or is invalid. Please request a new one.",
            ));
        }
        Err(error) => return Err(error),
    };

    user.promote_guest().await?;

    Ok(Redirect::intended(dashboard::show, ()).with("status", "Your email is verified."))
}
