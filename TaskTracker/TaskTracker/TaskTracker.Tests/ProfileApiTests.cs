using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace TaskTracker.Tests;

public class ProfileApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClientFor($"user-{Guid.NewGuid()}");

    private static async Task<string?> SavedName(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/users/me")).GetProperty("name").GetString();

    [Fact]
    public async Task NewUser_HasNoName() => Assert.Null(await SavedName(_client));

    [Fact]
    public async Task SavedName_IsTrimmedAndVisibleOnlyToItsOwner()
    {
        var response = await _client.PutAsJsonAsync("/api/users/me", new { name = "  Jane Doe " });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Jane Doe", await SavedName(_client));
        Assert.Null(await SavedName(factory.CreateClientFor($"user-{Guid.NewGuid()}")));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task BlankName_Returns400(string name)
    {
        var response = await _client.PutAsJsonAsync("/api/users/me", new { name });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task SignedOutCaller_Returns401()
    {
        var response = await factory.CreateClient().GetAsync("/api/users/me");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
