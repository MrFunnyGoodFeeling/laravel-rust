use app::http::handlers::dashboard;
use app::models::{Role, User};
use laravel::auth::VerificationEmail;
use laravel::mail;
use laravel::testing::prelude::*;

async fn verify(app: &Application, user: &User) {
    let mail = mail::fake();

    app.post("/verify-email").acting_as(user).await.assert_redirect();

    let emails = mail.queued::<VerificationEmail>();

    app.get(&emails[0].mailable().url)
        .acting_as(user)
        .await
        .assert_redirect_to(route!(dashboard::show).expect("dashboard URL"));
}

#[laravel::test]
async fn guests_become_members_by_verifying_their_email(app: Application) -> laravel::Result<()> {
    let user = User::factory().unverified().create().await?;

    verify(&app, &user).await;

    let user = User::find_or_fail(user.id).await?;

    assert_eq!(user.role, Role::Member);
    assert!(user.email_verified_at.is_some());

    Ok(())
}

#[laravel::test]
async fn admins_stay_admins_when_verifying_their_email(app: Application) -> laravel::Result<()> {
    let admin = User::factory().unverified().admin().create().await?;

    verify(&app, &admin).await;

    assert_eq!(User::find_or_fail(admin.id).await?.role, Role::Admin);

    Ok(())
}

#[laravel::test]
async fn invalid_links_lead_back_to_the_notice(app: Application) -> laravel::Result<()> {
    let user = User::factory().unverified().create().await?;

    app.get(format!("/verify-email/{}/invalid", user.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/verify-email");

    assert_eq!(User::find_or_fail(user.id).await?.role, Role::Guest);

    Ok(())
}

#[laravel::test]
async fn guests_cannot_see_the_dashboard(app: Application) -> laravel::Result<()> {
    let user = User::factory().unverified().create().await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_redirect_to("/verify-email");

    Ok(())
}
