# Xorshift32

Instance-owned uint32 xorshift stream. createXorshift32(seed, offset=.5) returns a deterministic generator in the open interval (0,1) by default. Offset 0 preserves the legacy endpoint convention for substrate flecks. Seed zero maps to one. This is the (13,17,5) xorshift algorithm, not the existing independently keyed integer hash stream. Not cryptographic.
