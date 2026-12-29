using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace TaskTracker.Tests;

public class TaskUpdateTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClientFor($"user-{Guid.NewGuid()}");

    private async Task<string> CreateTask(string status)
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new { description = "Original", status });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await Json(response)).GetProperty("id").GetString()!;
    }

    private static Task<JsonElement> Json(HttpResponseMessage response) =>
        response.Content.ReadFromJsonAsync<JsonElement>();

    private async Task<JsonElement> Saved(string id) =>
        await _client.GetFromJsonAsync<JsonElement>($"/api/tasks/{id}");

    [Fact]
    public async Task Create_WithoutStatus_DefaultsToTodo()
    {
        var response = await _client.PostAsJsonAsync("/api/tasks", new { description = "New" });

        Assert.Equal("todo", (await Json(response)).GetProperty("status").GetString());
    }

    [Theory]
    [InlineData("todo", "in-progress")]
    [InlineData("todo", "done")]
    [InlineData("in-progress", "todo")]
    [InlineData("in-progress", "done")]
    public async Task OpenTask_CanMoveToAnyStatus(string from, string to)
    {
        var id = await CreateTask(from);

        var response = await _client.PatchAsJsonAsync($"/api/tasks/{id}/status", new { status = to });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(to, (await Saved(id)).GetProperty("status").GetString());
    }

    [Theory]
    [InlineData("todo")]
    [InlineData("in-progress")]
    public async Task DoneTask_CannotBeReopenedByStatusChange(string status)
    {
        var id = await CreateTask("done");

        var response = await _client.PatchAsJsonAsync($"/api/tasks/{id}/status", new { status });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await Json(response);
        Assert.Equal("Completed tasks can't be reopened.", problem.GetProperty("detail").GetString());
        Assert.Equal("task_status_locked", problem.GetProperty("code").GetString());
        Assert.Equal("done", (await Saved(id)).GetProperty("status").GetString());
    }

    [Fact]
    public async Task DoneTask_RejectedEditChangesNothing()
    {
        var id = await CreateTask("done");

        var response = await _client.PutAsJsonAsync($"/api/tasks/{id}", new { description = "Changed", status = "todo" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("Original", (await Saved(id)).GetProperty("description").GetString());
    }

    [Fact]
    public async Task DoneTask_TitleCanStillBeEdited()
    {
        var id = await CreateTask("done");

        var response = await _client.PutAsJsonAsync($"/api/tasks/{id}", new { description = "Changed", status = "done" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Changed", (await Saved(id)).GetProperty("description").GetString());
    }

    [Fact]
    public async Task Edit_WithoutStatus_KeepsCurrentStatus()
    {
        var id = await CreateTask("in-progress");

        await _client.PutAsJsonAsync($"/api/tasks/{id}", new { description = "Changed" });

        Assert.Equal("in-progress", (await Saved(id)).GetProperty("status").GetString());
    }

    [Fact]
    public async Task AnotherUsersDoneTask_IsNotFound()
    {
        var id = await CreateTask("done");
        var stranger = factory.CreateClientFor("stranger");

        var response = await stranger.PatchAsJsonAsync($"/api/tasks/{id}/status", new { status = "todo" });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
