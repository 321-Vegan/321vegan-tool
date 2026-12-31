export const retailChainsKeys = {
  all: () => ["retailChains"],
  match: (name) => [...retailChainsKeys.all(), "match", name],
};
