---
library: std/nn
title: std/nn
group: libraries
status: partial
summary: Neural networks in E: model files, tokenizer and the steps of a transformer.
summary_es: Redes neuronales en E: archivos de modelo, tokenizador y los pasos de un transformer.
summary_de: Neuronale Netze in E: Modelldateien, Tokenizer und die Schritte eines Transformers.
related: bin-elara-nn, std-gfx3d, vm
commit: 40117c5d4
---
## What it does

An inference stack for language models with the layout of Microsoft's Phi-3. It reads Hugging Face checkpoints, translates their settings, splits text into tokens, keeps the attention cache and runs each stage of a layer as parallel tasks on the [[vm]].

## Talk to it

There is no single call that runs a model. The parts are separate modules:

- `libElaraParallelAssembly/e/stdlib/nn/hf_config.em@nn_hf_translate_transformer_config`: `nn_hf_translate_transformer_config` reads a model's `config.json`.
- `libElaraParallelAssembly/e/stdlib/nn/safetensors.em@nn_safetensors_tensor_from_header`: `nn_safetensors_tensor_from_header` finds a weight in a file.
- `libElaraParallelAssembly/e/stdlib/nn/checkpoint_stream.em@nn_checkpoint_stream_next_chunk_size`: `nn_checkpoint_stream_next_chunk_size` and its neighbours read weights piece by piece.
- `libElaraParallelAssembly/e/stdlib/nn/tokenizer.em@NnTokenizerManifest`, `libElaraParallelAssembly/e/stdlib/nn/kv_cache.em@NnKvCacheDescriptor` and the files ending in `_executor.em`: the run itself.

## Good to know

A preview that is still changing. No app in Elara OS answers questions with it, and no model weights are included. [[bin-elara-nn]] only checks files. Other model families are refused on purpose. [[std-gfx3d]] uses two of its files, `libElaraParallelAssembly/e/stdlib/nn/f32_ops.em@nn_f32_add_bits` and `libElaraParallelAssembly/e/stdlib/nn/f32_trig.em@nn_f32_sin_bits`, which is why 3D programs list this library. Tasks run on the processor; there is no GPU support.

## Where to start

- `libElaraParallelAssembly/e/stdlib/nn/README.md`
