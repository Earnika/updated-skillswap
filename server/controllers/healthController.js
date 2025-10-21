export const healthCheck = (req, res) => {
  res.json({ ok: true, message: 'SkillSwap API healthy' });
};
