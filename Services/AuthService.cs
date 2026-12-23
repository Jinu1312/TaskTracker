

using Microsoft.AspNetCore.Identity;
using MongoDB.Driver;
using TaskTracker.Data;
using TaskTracker.DTOs.Request;
using TaskTracker.Models;

namespace TaskTracker.Services;

public class AuthService(MongoDbContext context)
{
    private readonly PasswordHasher<User> _hasher = new();

    public async Task<bool> RegisterAsync(RegisterRequest request, CancellationToken ct)
    {
        var user = new User
        {
            Email = request.Email.Trim().ToLowerInvariant(),
            CreatedAt = DateTime.UtcNow
        };
        user.PasswordHash = _hasher.HashPassword(user, request.Password);

        try
        {
            await context.Users.InsertOneAsync(user, cancellationToken: ct);
            return true;
        }
        catch (MongoWriteException ex) when (ex.WriteError.Category == ServerErrorCategory.DuplicateKey)
        {
            return false; 
        }
    }
}