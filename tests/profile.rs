use app::models::{Role, User};
use laravel::auth::VerificationEmail;
use laravel::mail;
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_can_open_their_settings(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/settings").acting_as(&user).await.assert_ok();

    Ok(())
}

#[laravel::test]
async fn users_can_change_their_name(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.patch("/profile")
        .acting_as(&user)
        .form([("name", "New Name"), ("email", user.email.as_str())])
        .await
        .assert_redirect();

    let user = User::find_or_fail(user.id).await?;

    assert_eq!(user.name, "New Name");
    assert_eq!(user.role, Role::Member);
    assert!(user.email_verified_at.is_some());

    Ok(())
}

#[laravel::test]
async fn members_become_guests_until_they_verify_a_new_email(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = User::factory().create().await?;

    app.patch("/profile")
        .acting_as(&user)
        .form([("name", user.name.as_str()), ("email", "new@example.com")])
        .await
        .assert_redirect();

    let user = User::find_or_fail(user.id).await?;

    assert_eq!(user.role, Role::Guest);
    assert!(user.email_verified_at.is_none());
    mail.assert_queued_to::<VerificationEmail>("new@example.com");

    Ok(())
}

#[laravel::test]
async fn users_can_update_their_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put("/password")
        .acting_as(&user)
        .form([
            ("current_password", "password"),
            ("password", "new-password"),
            ("password_confirmation", "new-password"),
        ])
        .await
        .assert_redirect();

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "new-password")])
        .await
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn updating_a_password_needs_the_current_one(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put("/password")
        .acting_as(&user)
        .form([
            ("current_password", "wrong-password"),
            ("password", "new-password"),
            ("password_confirmation", "new-password"),
        ])
        .await
        .assert_invalid_in("updatePassword", &["current_password"]);

    Ok(())
}

#[laravel::test]
async fn users_can_delete_their_account(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.delete("/profile")
        .acting_as(&user)
        .form([("password", "password")])
        .await
        .assert_redirect_to("/")
        .assert_guest();

    app.assert_model_missing(&user).await;

    Ok(())
}

#[laravel::test]
async fn deleting_an_account_needs_the_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.delete("/profile")
        .acting_as(&user)
        .form([("password", "wrong-password")])
        .await
        .assert_invalid_in("deleteAccount", &["password"]);

    app.assert_model_exists(&user).await;

    Ok(())
}

#[laravel::test]
async fn the_last_admin_cannot_abandon_other_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    User::factory().create().await?;

    app.delete("/profile")
        .acting_as(&admin)
        .form([("password", "password")])
        .await
        .assert_redirect();

    app.assert_model_exists(&admin).await;

    Ok(())
}
