using Microsoft.EntityFrameworkCore;

namespace Pathway.Shared.Persistence;

public static class ModelBuilderExtensions
{
    public static void ConfigureUuidV7PrimaryKeys(this ModelBuilder modelBuilder)
    {
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            var idProp = entityType.FindProperty("Id");
            if (idProp is not null && idProp.ClrType == typeof(Guid))
            {
                idProp.SetDefaultValueSql("uuidv7()");
            }
        }
    }
}