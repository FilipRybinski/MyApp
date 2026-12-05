FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS base
USER $APP_UID
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["microservices/Mailer", "microservices/Mailer"]
COPY ["microservices/Shared", "microservices/Shared"]
COPY ["microservices/InternalClient", "microservices/InternalClient"]

RUN dotnet restore "microservices/Mailer/Mailer.Api/Mailer.Api.csproj"
COPY . .

WORKDIR "/src/microservices/Mailer/Mailer.Api"
RUN dotnet build "Mailer.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "Mailer.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Mailer.Api.dll"]
