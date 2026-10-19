# Computer vision projects

## Vehicle re-identification

I built a vehicle re-identification pipeline that matches the same vehicle across different CCTV cameras, trained on the VeRi-776 benchmark with a joint cross-entropy and hard-mined triplet loss and evaluated as retrieval with mAP and CMC curves. I compared MobileNetV3-Small, ResNet18 and VGG16 backbones, then tuned learning rate, batch size and optimiser one at a time across 15+ reproducible runs.

That lifted retrieval mAP from 45.2% to 55.6%, about a 23% relative gain. ResNet18 beat VGG16 by 33 points of mAP, so architecture mattered more than parameter count, and vanilla SGD cost 40 points against AMSGrad at the same learning rate. A batch size of 512 also trained about 20% faster. The code is at github.com/vyshnav20157/Vehicle-ReIdentification.

## KnifeHunter

KnifeHunter is a multi-label knife classification pipeline over 543 classes. I compared EfficientNet-B0, ResNet-50 and DeiT-Small in the same pipeline across 12+ controlled experiments to see how CNNs and vision transformers stack up on the task.

ResNet-50 won, reaching a test mAP of 0.531 with an optimised batch size. Tuning the learning rate lifted ResNet-50 from 0.472 to 0.509, and horizontal flips improved DeiT from 0.458 to 0.475.

## Retinal image grading

I worked on grading retinal images by diabetic retinopathy severity, across five grades from no DR to proliferative, using 35,000+ fundus images from Kaggle. I trained an ImageNet-pretrained EfficientNet-B5 as a single-output ordinal regression model with sample-weighted MSE, AdamW, gradient accumulation and warmup cosine scheduling, and also explored DeiT, ConvNeXt-Tiny, MobileNetV2 and a hybrid EfficientNet-B4 plus Swin model. Tuning the grade thresholds on validation data and adding 16-pass test-time augmentation took the EfficientNet-B5 to a quadratic weighted kappa of 0.8273. QWK suits this task because the grades are ordered, so a prediction that's one grade off counts as less wrong than one that's three grades off.
