using System.Net;
using System.Net.Http.Json;

namespace TaskTracker.Tests;

public class TasksApiTests : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client;

    public TasksApiTests(ApiFactory factory)
    {
        _client = factory.CreateClientFor("create-task-user");
    }

    [Fact]
    public async Task Create_ValidDescription_Returns201()
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new { description = "Test task" });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task Create_EmptyDescription_Returns400()
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new { description = "" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}