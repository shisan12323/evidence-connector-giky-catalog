# Giky API published rate review

The included values are synthetic. Base rates and optional input-image charges are shown separately.

```sql giky_rates
select model_slug, operation, resolution, duration_seconds, unit,
       amount_usd, when_json, input_image_fee_usd, free_input_images
from giky.rates
order by model_slug, operation, duration_seconds, when_json
```
