require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { 
  joinVoiceChannel, 
  createAudioPlayer, 
  createAudioResource, 
  AudioPlayerStatus,
  VoiceConnectionStatus,
  StreamType
} = require('@discordjs/voice');

const path = require('path');
const http = require('http');
const fs = require('fs');
const { spawn } = require('child_process');
const ffmpegPath = require('ffmpeg-static');

require('opusscript');
require('libsodium-wrappers');

// Health check
const PORT = process.env.PORT || 8080;
http.createServer((req, res) => {
  res.writeHead(200);
  res.end('10 Bots - Nuclear Stacked');
}).listen(PORT);

const tokens = [
  process.env.TOKEN1, process.env.TOKEN2, process.env.TOKEN3, process.env.TOKEN4, process.env.TOKEN5,
  process.env.TOKEN6, process.env.TOKEN7, process.env.TOKEN8, process.env.TOKEN9, process.env.TOKEN10
].filter(t => t);

console.log(`Starting ${tokens.length} bots in NUCLEAR STACKED mode...`);

tokens.forEach((token, index) => {
  const botNum = index + 1;
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildVoiceStates
    ]
  });

  let connection;
  let player;

  client.on('ready', () => {
    console.log(`[Bot ${botNum}] ONLINE ✅`);
  });

  client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!joinall') {
      const vc = message.member.voice.channel;
      if (!vc) return;
      
      setTimeout(async () => {
        try {
          if (connection) connection.destroy();
          connection = joinVoiceChannel({
            channelId: vc.id,
            guildId: message.guild.id,
            adapterCreator: client.guilds.cache.get(message.guild.id).voiceAdapterCreator, // <--- INDEPENDENT PIPELINE FOR EACH BOT
            selfDeaf: true,
            group: client.user.id
          });
          console.log(`[Bot ${botNum}] JOINED ✅`);
        } catch (err) {
          console.error(`[Bot ${botNum}] JOIN ERROR:`, err.message);
        }
      }, index * 300);
    }

    if (message.content === '!stall' || message.content === '!ctxsp') {
      if (!connection) return;

      const audioPath = path.join(__dirname, 'mega_loud.mp3');
      if (fs.existsSync(audioPath)) {
        // No delays - play immediately for zero lag
        const resource = createAudioResource(audioPath, {
          inlineVolume: true,
          inputType: StreamType.Arbitrary
        });

        if (resource.volume) {
          resource.volume.setVolume(10.0); // 10x digital multiplier (FASTER/LOUDER)
        }

        if (player) {
          try {
            player.stop();
          } catch (e) {}
        }
        
        player = createAudioPlayer();
        player.play(resource);
        connection.subscribe(player);
        console.log(`[Bot ${botNum}] PURE EARRAPE PLAYING 🔊🌋☢️`);
      }
    }

    if (message.content === '!spall') {
      if (!connection) return;

      const audioPath = path.join(__dirname, 'mega_loud.mp3');
      if (fs.existsSync(audioPath)) {
        // No delays - play immediately for zero lag
        const resource = createAudioResource(audioPath, {
          inlineVolume: true,
          inputType: StreamType.Arbitrary
        });

        if (resource.volume) {
          resource.volume.setVolume(10.0);
        }

        if (player) {
          try {
            player.stop();
          } catch (e) {}
        }
        
        player = createAudioPlayer();
        player.play(resource);
        connection.subscribe(player);
        console.log(`[Bot ${botNum}] SPAM MODE ACTIVE 🔊🔊🔊`);
      }
    }

    if (message.content === '!dsall') { 
      if (player) {
        try {
          player.stop();
        } catch (e) {}
      }
      if (connection) {
        try {
          connection.destroy();
        } catch (e) {}
        connection = null;
      }
      console.log(`[Bot ${botNum}] DESTROYED ✅`);
    }

    if (message.content === '!stopall' || message.content === '!ctxst') { 
      if (player) {
        try {
          player.stop();
        } catch (e) {}
        player = null; // Reset player so it can be reused
      }
      console.log(`[Bot ${botNum}] STOPPED ⏹️`);
    }

    if (message.content === '!leaveall' || message.content === '!ctxlv') { 
      if (connection) {
        try {
          connection.destroy();
        } catch (e) {}
        connection = null;
      }
      console.log(`[Bot ${botNum}] LEFT ✅`);
    }

    if (message.content === '!joinall' || message.content === '!ctxjo') {
      const vc = message.member.voice.channel;
      if (!vc) return;
      
      setTimeout(async () => {
        try {
          // Safely destroy previous connection if it exists
          if (connection) {
            try {
              connection.destroy();
            } catch (e) {
              // Connection already destroyed, continue
            }
            connection = null;
          }
          
          connection = joinVoiceChannel({
            channelId: vc.id,
            guildId: message.guild.id,
            adapterCreator: client.guilds.cache.get(message.guild.id).voiceAdapterCreator,
            selfDeaf: true,
            group: client.user.id
          });
          console.log(`[Bot ${botNum}] JOINED ✅`);
        } catch (err) {
          console.error(`[Bot ${botNum}] JOIN ERROR:`, err.message);
        }
      }, index * 300);
    }
  });

  // Stagger bot logins to prevent Discord rate limiting (3 second delay between each)
  setTimeout(() => {
    client.login(token).catch(err => console.error(`[Bot ${botNum}] LOGIN FAILED:`, err.message));
  }, index * 3000);
});
