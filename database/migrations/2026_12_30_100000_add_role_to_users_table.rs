use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table
                .enumeration("role", ["guest", "member", "admin"])
                .default("guest");
        })
        .await?;

    tx.query("UPDATE users SET role = 'member' WHERE email_verified_at IS NOT NULL")
        .statement()
        .await?;

    Ok(())
}
