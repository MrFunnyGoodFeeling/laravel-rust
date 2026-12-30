use laravel::auth::{Authenticate, RedirectIfAuthenticated, RequireVerifiedEmail};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::auth::{
    email_verifications, password_confirmations, password_reset_links, password_resets, registrations, sessions,
};
use crate::http::handlers::{admin, dashboard, password, profile, welcome};

pub fn routes(route: &mut Router) {
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/", welcome::show);

        route.get("/register", registrations::create);
        route
            .post("/register", registrations::store)
            .middleware(Throttle::per_minute(6).bucket("register"));

        route.get("/login", sessions::create);
        route.post("/login", sessions::store);

        route.get("/forgot-password", password_reset_links::create);
        route
            .post("/forgot-password", password_reset_links::store)
            .middleware(Throttle::per_minute(6).bucket("password-reset-link"));

        route.get("/reset-password/{token}", password_resets::create);
        route
            .post("/reset-password", password_resets::store)
            .middleware(Throttle::per_minute(6).bucket("password-reset"));
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        route.get("/verify-email", email_verifications::create);
        route
            .post("/verify-email", email_verifications::store)
            .middleware(Throttle::per_minute(6).bucket("verification-resend"));
        route
            .get("/verify-email/{id}/{hash}", email_verifications::update)
            .middleware(Throttle::per_minute(6).bucket("verification-verify"));

        route.get("/confirm-password", password_confirmations::create);
        route
            .post("/confirm-password", password_confirmations::store)
            .middleware(Throttle::per_minute(6).bucket("password-confirmation"));

        route.get("/settings", profile::edit);
        route.patch("/profile", profile::update);
        route.delete("/profile", profile::destroy);
        route.put("/password", password::update);
    });

    route
        .middleware(Authenticate)
        .middleware(RequireVerifiedEmail)
        .group(|route| {
            route.get("/dashboard", dashboard::show);

            route.get("/admin", admin::features::index);
            route.prefix("/admin").group(|route| {
                route.get("/users", admin::users::index);
                route.patch("/users/{user}", admin::users::update);
                route.delete("/users/{user}", admin::users::destroy);
            });
        });

    route.fallback(async || laravel::abort(404));
}
