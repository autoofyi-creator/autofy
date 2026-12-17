const { renderSitemap } = require('./_lib/render'); const { allSorted } = require('./_lib/db');
module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.status(200).send(renderSitemap(await allSorted()));
};
