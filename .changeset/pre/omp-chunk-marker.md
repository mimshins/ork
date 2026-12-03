---
"@krapht/ork": patch
---

On `omp`, only a frame of type `rpc_chunk` (omp's own chunk shape) ends a leg as
a chunked frame; a frame that merely has a `chunk` field no longer does.
