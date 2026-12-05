FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS base
USER $APP_UID
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["microservices/ActionTokens", "microservices/ActionTokens"]
COPY ["microservices/Shared", "microservices/Shared"]
COPY ["microservices/InternalClient", "microservices/InternalClient"]
COPY ["microservices-tests/MyApp.ActionTokens.Tests.Unit", "microservices-tests/MyApp.ActionTokens.Tests.Unit"]

RUN dotnet restore "microservices/ActionTokens/ActionTokens.Api/ActionTokens.Api.csproj"

WORKDIR "/src/microservices-tests/MyApp.ActionTokens.Tests.Unit"
RUN dotnet test -c $BUILD_CONFIGURATION

WORKDIR "/src/microservices/ActionTokens/ActionTokens.Api"
RUN dotnet build "ActionTokens.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "ActionTokens.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ActionTokens.Api.dll"]
