using Microsoft.AspNetCore.Routing;

namespace Pathway.Shared.Api;

public interface IEndpointModule
{
    static abstract void MapEndpoints(IEndpointRouteBuilder app);
}
