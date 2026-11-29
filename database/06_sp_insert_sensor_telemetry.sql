GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE dbo.sp_InsertSensorTelemetry
    @RoomID INT,
    @Temperature DECIMAL(5, 2),
    @Humidity DECIMAL(5, 2),
    @CO2Level INT,
    @LightLux INT = 500,
    @DataID BIGINT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.SensorData (RoomID, Temperature, Humidity, CO2Level, LightLux)
    VALUES (@RoomID, @Temperature, @Humidity, @CO2Level, @LightLux);

    SET @DataID = SCOPE_IDENTITY();
END;
GO