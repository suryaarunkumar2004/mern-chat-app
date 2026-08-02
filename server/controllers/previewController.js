const fetch = require('node-fetch');
const cheerio = require('cheerio');

async function getLinkPreview(req, res) {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'URL required' });
    
    const response = await fetch(url, { timeout: 5000 });
    const html = await response.text();
    const $ = cheerio.load(html);
    
    const title = $('meta[property="og:title"]').attr('content') || 
                  $('title').text() || 
                  'Link Preview';
    const description = $('meta[property="og:description"]').attr('content') || 
                        $('meta[name="description"]').attr('content') || 
                        '';
    const image = $('meta[property="og:image"]').attr('content') || 
                  $('meta[name="twitter:image"]').attr('content') || 
                  '';
    
    res.json({ title, description, image, url });
  } catch (err) {
    console.error('Link preview error:', err);
    res.status(500).json({ error: 'Failed to fetch preview' });
  }
}

module.exports = { getLinkPreview };
