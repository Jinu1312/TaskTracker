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
    public IMongoCollection<User> Users { get; }

    public MongoDbContext(IOptions<MongoDbSettings> options)
    {
        var settings = options.Value;
        var mongoClient = new MongoClient(settings.ConnectionString);
        _database = mongoClient.GetDatabase(settings.DatabaseName);
        Tasks = _database.GetCollection<TaskItem>(settings.TasksCollection);
        Users = _database.GetCollection<User>(settings.UsersCollection);
        Users.Indexes.CreateOne(new CreateIndexModel<User>(
    Builders<User>.IndexKeys.Ascending(u => u.Email),
    new CreateIndexOptions { Unique = true }));
    }

    public Task PingAsync(CancellationToken ct) =>
        _database.RunCommandAsync<BsonDocument>(new BsonDocument("ping", 1), cancellationToken: ct);

}