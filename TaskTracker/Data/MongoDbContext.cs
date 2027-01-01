using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;
using TaskTracker.Models;
using TaskTracker.Settings;

namespace TaskTracker.Data;

public class MongoDbContext
{
    private readonly IMongoDatabase _database;

    public IMongoCollection<TaskItem> Tasks { get; }
    public IMongoCollection<UserProfile> Users { get; }
    public IMongoCollection<TaskActivity> Activities { get; }

    public MongoDbContext(IOptions<MongoDbSettings> options)
    {
        var settings = options.Value;

        var url = new MongoUrl(settings.ConnectionString);
        Console.WriteLine($"Mongo host: {url.Server.Host}");

        var mongoClient = new MongoClient(settings.ConnectionString);
        _database = mongoClient.GetDatabase(settings.DatabaseName);
        Tasks = _database.GetCollection<TaskItem>(settings.TasksCollection);
        Users = _database.GetCollection<UserProfile>(settings.UsersCollection);
        Tasks.Indexes.CreateOne(new CreateIndexModel<TaskItem>(
    Builders<TaskItem>.IndexKeys.Ascending(t => t.OwnerId).Ascending(t => t.CreatedAt)));
    Activities = _database.GetCollection<TaskActivity>(settings.ActivitiesCollection);

    }

    public Task PingAsync(CancellationToken ct) =>
        _database.RunCommandAsync<BsonDocument>(new BsonDocument("ping", 1), cancellationToken: ct);
}
