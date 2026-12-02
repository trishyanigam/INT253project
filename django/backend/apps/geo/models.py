from django.db import models
from django.utils.text import slugify


class State(models.Model):
    class Kind(models.TextChoices):
        STATE = "state", "State"
        UT = "ut", "Union Territory"

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True, blank=True)
    kind = models.CharField(max_length=10, choices=Kind.choices, default=Kind.STATE)
    region = models.CharField(max_length=40, help_text="North, South, East, West, Northeast, Central")
    capital = models.CharField(max_length=80, blank=True)
    image = models.URLField(blank=True)
    tagline = models.CharField(max_length=160, blank=True)

    class Meta:
        ordering = ["name"]
        indexes = [models.Index(fields=["region"]), models.Index(fields=["kind"])]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class City(models.Model):
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name="cities")
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    class Meta:
        unique_together = ("state", "name")
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.name}-{self.state.slug}")
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.name}, {self.state.name}"
