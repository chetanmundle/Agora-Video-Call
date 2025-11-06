using AgoraVideo_POC_Backend.DTOs;
using AgoraVideo_POC_Backend.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AgoraVideo_POC_Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AgoraController : ControllerBase
    {
        private readonly AgoraService _agoraService;

        public AgoraController(AgoraService agoraService)
        {
            _agoraService = agoraService;
        }

        [HttpPost("generate-token")]
        public IActionResult GenerateToken([FromBody] AgoraTokenRequestDto dto)
        {
            var response =  _agoraService.GenerateTokenAsync(dto.RoomName, dto.UniqueId);
            return StatusCode((int)response.StatusCode, response);
        }
    }
}
