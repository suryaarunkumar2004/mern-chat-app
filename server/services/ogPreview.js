const fetch = require('node-fetch');
const cheerio = require('cheerio');

async function getOpenGraphPreview(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 5000,
    });
    
    const html = await response.text();
    const $ = cheerio.load(html);
    
    const title = $('meta[property="og:title"]').attr('content') || 
                  $('title').text() || 
                  url;
    
    const description = $('meta[property="og:description"]').attr('content') || 
                        $('meta[name="description"]').attr('content') || 
                        '';
    
    const image = $('meta[property="og:image"]').attr('content') || 
                  $('meta[name="twitter:image"]').attr('content') || 
                  '';
    
    const siteName = $('meta[property="og:site_name"]').attr('content') || '';
    const favicon = $('link[rel="icon"]').attr('href') || 
                    $('link[rel="shortcut icon"]').attr('href') || 
                    '';
    
    const baseUrl = new URL(url);
    const fullImage = image ? new URL(image, baseUrl).href : '';
    const fullFavicon = favicon ? new URL(favicon, baseUrl).href : '';
    
    return {
      title,
      description,
      image: fullImage,
      siteName,
      favicon: fullFavicon,
      url,
    };
  } catch (error) {
    console.error('OpenGraph error:', error);
    return null;
  }
}

function isYouTubeUrl(url) {
  const patterns = [
    /youtube\.com\/watch\?v=/,
    /youtu\.be\//,
    /youtube\.com\/embed\//,
  ];
  return patterns.some(p => p.test(url));
}

function getYouTubeId(url) {
  const patterns = [
    /v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /embed\/([^?]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

module.exports = { getOpenGraphPreview, isYouTubeUrl, getYouTubeId };
