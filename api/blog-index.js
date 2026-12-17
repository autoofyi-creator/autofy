const { renderIndex } = require('./_lib/render'); const { allSorted } = require('./_lib/db');
module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
  res.status(200).send(renderIndex(await allSorted()));
};
