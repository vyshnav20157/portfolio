# Language and multimodal projects

## MSc thesis

For my MSc thesis at Surrey, supervised by Dr. Diptesh Kanojia, I extended TRACE, a multimodal classifier built for hateful memes that picks the most useful of several generated image captions and fuses it with the image through CLIP. I took it to three new datasets and four tasks: misogyny (MAMI), humour and offensiveness (Memotion 1.0) and sarcasm (MMSD2.0), without changing its model code so the results stay comparable to the original.

I built a fully local captioning pipeline: RAM++ tags each image, GroundingDINO finds the objects, and a vision-language model (InternVL2.5-8B, and later Qwen2.5-VL-7B) writes a short grounded caption, with prompts written so a caption can't leak the label. It captioned 44,032 images, resumably and safely in parallel.

Then I ran a 28-run modality ablation, from image-only up to the full caption-scoring pipeline, and compared every pair with paired significance tests (McNemar and a 10,000-resample bootstrap I vectorised from about 14 seconds to 0.05 seconds per comparison), corrected across 84 comparisons.

The result is an honest, qualified negative. On MMSD2.0 sarcasm the full pipeline reaches 0.83 accuracy and 0.81 sarcastic-class F1, but that's statistically level with simply using the tweet text, and elsewhere simpler single-caption setups match or beat it. I also found that captions improve ranking but hurt calibration at the fixed 0.5 threshold.

## NLP Hub

NLP Hub brings HuggingFace pipelines together behind one interface, with dialect-aware handling for text that doesn't follow standard language. It's a Dockerised Flask dashboard for sentiment analysis and sarcasm detection, with lazy-loaded, cached models, and it's live on Hugging Face Spaces.

Behind it I benchmarked 20+ models on BESSTIE, which covers Australian, Indian and British English: TF-IDF baselines with logistic regression, SVM and random forests, fine-tuned ALBERT, DistilBERT and RoBERTa, and TinyLlama-1.1B tuned with LoRA. Across 3×3 cross-variety experiments RoBERTa reached a sentiment macro-F1 of up to 0.9523, and TinyLlama with LoRA reached a sarcasm macro-F1 of up to 0.7724.
