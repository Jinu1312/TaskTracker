using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace TaskTracker.Tests;

public class TasksApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public TasksApiTests(WebApplicationFactory<Program> factory)
    {
        // Separate database, so tests don't touch your real tasks
        _client = factory
            .WithWebHostBuilder(b => b.UseSetting("MongoDb:DatabaseName", "TaskTrackerTestDb"))
            .CreateClient();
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