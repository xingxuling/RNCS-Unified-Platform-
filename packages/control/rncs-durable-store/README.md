# RNCS Durable Store

Node-only atomic JSON storage primitive. It owns temp-file write, file sync, atomic rename, directory sync, and primary/temp recovery. Callers own schema validation, semantic roots, receipts, and all authority decisions.

Within one Node.js process, saves, loads and recovery for the same normalized path run in call order across store instances. A failed operation releases the path for subsequent calls.

This package is a lowering/provider utility, not a canonical world-state owner. A successful store operation never grants commit, promotion, or production authority.
