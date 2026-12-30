use app::models::{Role, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_can_search_and_filter_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let guest = create!(User::factory().unverified() { name: "Findable Guest" }).await?;
    create!(User::factory() { name: "Findable Member" }).await?;

    app.get("/admin/users?search=&role=")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/Users/Index")
        .has_count("users.data", 3)
        .missing("users.data.0.password");

    app.get("/admin/users?search=findable&role=guest")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .has_count("users.data", 1)
        .equals("users.data.0.id", guest.id);

    Ok(())
}

#[laravel::test]
async fn only_verified_admins_can_open_the_panel(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let unverified_admin = User::factory().unverified().admin().create().await?;

    app.get("/admin").await.assert_redirect_to("/login");
    app.get("/admin/users").await.assert_redirect_to("/login");
    app.get("/admin").acting_as(&member).await.assert_forbidden();
    app.get("/admin/users").acting_as(&member).await.assert_forbidden();
    app.get("/admin/users")
        .acting_as(&unverified_admin)
        .await
        .assert_redirect_to("/verify-email");

    Ok(())
}

#[laravel::test]
async fn the_admin_page_lists_the_features(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/Features/Index");

    Ok(())
}

#[laravel::test]
async fn admins_can_promote_and_demote_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    for (name, role) in [("admin", Role::Admin), ("member", Role::Member)] {
        app.patch(format!("/admin/users/{}", user.id))
            .acting_as(&admin)
            .form([("role", name)])
            .await
            .assert_redirect();

        assert_eq!(User::find_or_fail(user.id).await?.role, role);
    }

    Ok(())
}

#[laravel::test]
async fn unverified_users_cannot_be_made_members(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let guest = User::factory().unverified().create().await?;

    app.patch(format!("/admin/users/{}", guest.id))
        .acting_as(&admin)
        .form([("role", "member")])
        .await
        .assert_invalid(&["role"]);

    assert_eq!(User::find_or_fail(guest.id).await?.role, Role::Guest);

    Ok(())
}

#[laravel::test]
async fn admins_can_delete_users(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.delete(format!("/admin/users/{}", user.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_model_missing(&user).await;

    Ok(())
}

#[laravel::test]
async fn admins_cannot_demote_or_delete_themselves(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let url = format!("/admin/users/{}", admin.id);

    app.patch(&url)
        .acting_as(&admin)
        .form([("role", "member")])
        .await
        .assert_forbidden();
    app.delete(&url).acting_as(&admin).await.assert_forbidden();

    assert_eq!(User::find_or_fail(admin.id).await?.role, Role::Admin);

    Ok(())
}

#[laravel::test]
async fn members_cannot_manage_users(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let other = User::factory().create().await?;
    let url = format!("/admin/users/{}", other.id);

    app.patch(&url)
        .acting_as(&member)
        .form([("role", "admin")])
        .await
        .assert_forbidden();
    app.delete(&url).acting_as(&member).await.assert_forbidden();

    assert_eq!(User::find_or_fail(other.id).await?.role, Role::Member);

    Ok(())
}
