using AgoraIO.Rtc;
using App.Common.Constants;
using App.Common.Models;

namespace AgoraVideo_POC_Backend.Services
{
    public class AgoraService
    {
        private readonly string _appId = string.Empty;
        private readonly string _appCertificate = string.Empty;

        public AgoraService(IConfiguration configuration)
        {
            // Read values directly from appsettings.json
            _appId = configuration["Agora:appId"] ?? "";
            _appCertificate = configuration["Agora:appCertificate"] ?? "";
        }

        public AppResponse<string> GenerateTokenAsync(string channelName, string uid)
        {
            //var jsonModel = new();
            try
            {
                if (string.IsNullOrEmpty(channelName) || string.IsNullOrEmpty(uid))
                    return AppResponse.Fail<string>("", "ChannelID or uid is Null", HttpStatusCodes.BadRequest);

                int expirationTimeInSeconds = 3600; // 1 hour
                uint currentTimestamp = (uint)DateTimeOffset.UtcNow.ToUnixTimeSeconds();
                uint privilegeExpiredTs = currentTimestamp + (uint)expirationTimeInSeconds;

                // Updated to use BuildToken method as BuildTokenWithUserAccount is not available
                string token = new RtcTokenBuilder().BuildToken(
                    _appId,
                    _appCertificate,
                    channelName,
                    true, // Assuming 'true' for publisher role
                    privilegeExpiredTs
                );


                return AppResponse.Success(token);


            }
            catch (Exception ex)
            {
                throw;
                //jsonModel.Message = ex.Message;
                //jsonModel.Status = StatusCodes.Status400BadRequest;
            }
            //return jsonModel;
        }
    }
}
