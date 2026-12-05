using Identity.Core.DTO;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.GetInternalUser;

public sealed record GetInternalUser(Guid Id) : IQuery<InternalUserDto?>;
