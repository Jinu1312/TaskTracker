namespace TaskTracker.Settings;

public class MongoDbSettings
{
    public string ConnectionString { get; set; } = string.Empty;
    public string DatabaseName { get; set; } = string.Empty;
    public string TasksCollection { get; set; } = string.Empty;

    // Defaulted, so deployments configured before profiles existed still start
    public string UsersCollection { get; set; } = "users";
    public string ActivitiesCollection { get; internal set; } = "activities";
}