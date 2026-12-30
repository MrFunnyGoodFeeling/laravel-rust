use app::http::handlers::dashboard;
use app::models::{Role, User};
use laravel::auth::VerificationEmail;
use laravel::mail;
use laravel::model::create;
use laravel::testing::prelude::*;

const FORM: [(&str, &str); 4] = [
    ("name", "Taylor"),
    ("email", "Taylor@Example.com"),
    ("password", "correct-horse-battery"),
    ("password_confirmation", "correct-horse-battery"),
];

async fn registered_user() -> laravel::Result<User> {
    User::first_where(User::email.eq("taylor@example.com"))
        .await
        .map(|user| user.expect("registered user"))
}

#[laravel::test]
async fn the_first_user_to_register_becomes_a_verified_admin(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();

    let response = app.post("/register").form(FORM).await;

    let user = registered_user().await?;

    response
        .assert_redirect_to(route!(dashboard::show)?)
        .assert_authenticated_as(&user);

    assert_eq!(user.role, Role::Admin);
    assert!(user.email_verified_at.is_some());
    assert!(mail.queued::<VerificationEmail>().is_empty());

    Ok(())
}

#[laravel::test]
async fn later_users_register_as_guests(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    User::factory().create().await?;

    app.post("/register").form(FORM).await.assert_redirect();

    let user = registered_user().await?;

    assert_eq!(user.role, Role::Guest);
    assert!(user.email_verified_at.is_none());
    mail.assert_queued_to::<VerificationEmail>(&user.email);

    Ok(())
}

#[laravel::test]
async fn users_cannot_choose_their_own_role(app: Application) -> laravel::Result<()> {
    let _mail = mail::fake();
    User::factory().create().await?;

    app.post("/register")
        .form(FORM.into_iter().chain([("role", "admin")]).collect::<Vec<_>>())
        .await
        .assert_redirect();

    assert_eq!(registered_user().await?.role, Role::Guest);

    Ok(())
}

#[laravel::test]
async fn an_email_can_only_be_registered_once(app: Application) -> laravel::Result<()> {
    create!(User::factory() { email: "taylor@example.com" }).await?;

    app.post("/register")
        .from("/register")
        .form(FORM)
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}
