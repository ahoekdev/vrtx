FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Vrtx.Api/Vrtx.Api.csproj Vrtx.Api/
RUN dotnet restore Vrtx.Api/Vrtx.Api.csproj
COPY . .
RUN dotnet publish Vrtx.Api/Vrtx.Api.csproj -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet","Vrtx.Api.dll"]
