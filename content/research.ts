import type { Entry } from './types'

export type Paper = Entry & {
  authors: string[]
  doi?: string
  pdf?: string
  license?: string
  keywords: string[]
  abstract: string
  question?: string
  motivation?: string
  methodology?: string[]
  setup?: { label: string; value: string }[]
  results?: {
    summary: string[]
    // Predicted label counts per cohort (n=200 each). Taken from Table 3.1 of the paper.
    table: { cohort: string; neutral: number; angry: number; sad: number; fear: number; other: number; accuracy: string }[]
  }
  scope?: string[]
  references?: string
  conclusion?: string
}

export const papers: Paper[] = [
  {
    slug: 'negative-affect-skew',
    title:
      'Quantifying Negative Affect Skew in Facial Emotion Recognition (FER) Systems Under Low-Bandwidth Resolution Degradation',
    description:
      'An audit showing that pixelated, low-resolution faces make a standard emotion-recognition model misread calm, neutral faces as sad, fearful or angry.',
    date: '2026-06-21',
    category: 'Algorithmic bias · Facial emotion recognition',
    status: 'published',
    authors: ['Naiyya Thapa'],
    doi: '10.5281/zenodo.20782475',
    url: 'https://doi.org/10.5281/zenodo.20782475',
    sourceUrl: 'https://zenodo.org/records/20782475',
    pdf: 'https://zenodo.org/records/20782475/files/AI_Research.pdf?download=1',
    license: 'CC BY 4.0',
    keywords: ['Biasness', 'Facial Emotion Recognition', 'Algorithmic Bias'],
    abstract:
      'Facial Emotion Recognition (FER) models increasingly govern automated clinical screening and human-computer interactions, yet their operational stability remains tethered to high-resolution data baselines. This paper presents an algorithmic audit of deep-convolutional emotion classification architectures (specifically leveraging the VGG-Face deployment framework via DeepFace) to evaluate performance stability under pixelation and compression constraints common to low-bandwidth developing regions. Utilizing a controlled pool of 400 neutral facial expressions from the FER-2013 repository, we contrast an uncorrupted control cohort against an experimental group subjected to programmatic resolution downscaling (12x12 native resolution back-interpolated to a 48x48 matrix). Our findings demonstrate an execution accuracy collapse from an 83.5% baseline classification rate in the high-resolution cohort down to 32.5% in the degraded experimental cohort. Crucially, error distribution was not random; instead, resolution degradation introduced a systematic negative affect bias, disproportionately misclassifying neutral resting expressions as Sad (23.5%), Fear (20%), and Angry (9%). These empirical results reveal severe deployment inequities for emotion-driven healthcare applications in low-bandwidth global infrastructures and propose optimization protocols for adaptive multi-scale training datasets.',
    question:
      'Does hardware-induced resolution degradation cause random errors in facial emotion recognition, or a systematic, non-random skew that misreads neutral faces as hostile or distressed?',
    motivation:
      'Bias research mostly examines demographic and phenotypic differences, and largely ignores infrastructure. In developing regions, faces are often captured on low-cost phone cameras and compressed over cellular networks. If that degradation pushes models toward negative emotions, people on cheaper hardware would be systematically misjudged by emotion-driven wellness, hiring and proctoring tools.',
    methodology: [
      'Framework: DeepFace in a cloud Python runtime, with a deep CNN using VGG-Face pre-trained weights, classifying seven emotions (Anger, Disgust, Fear, Happy, Neutral, Sad, Surprise).',
      'Data: 400 images from FER-2013 with the ground-truth label “Neutral”, split into a 200-image high-resolution control cohort and a 200-image experimental cohort.',
      'Degradation: each experimental image was downscaled to 12×12 pixels with bilinear interpolation (removing about 93.75% of spatial data), then upscaled to 48×48 with nearest-neighbour interpolation to keep the blocky artefacts.',
      'Evaluation: both cohorts ran through the same pipeline with enforce_detection=False; the highest-confidence emotion was recorded for each image.',
    ],
    setup: [
      { label: 'Model', value: 'VGG-Face weights via DeepFace' },
      { label: 'Dataset', value: 'FER-2013, Neutral-labelled images' },
      { label: 'Sample', value: 'N = 400 (200 control, 200 degraded)' },
      { label: 'Degradation', value: '48×48 → 12×12 (bilinear) → 48×48 (nearest)' },
      { label: 'Tooling', value: 'Python, DeepFace, OpenCV' },
      { label: 'Metric', value: 'Share of images classified as Neutral' },
    ],
    results: {
      summary: [
        'Accuracy fell from 83.5% (167 of 200) on high-resolution faces to 32.5% (65 of 200) on degraded faces, a drop of 51 percentage points.',
        'Of the 135 misclassified degraded faces, 34.8% were labelled Sad, 29.6% Fear and 13.3% Angry: 77.7% of all errors went to negative, distressed states.',
        'The paper explains the skew through CNN feature extraction: blocky shadows around eyes and mouth read as frowns, tight lips or widened eyes.',
      ],
      table: [
        { cohort: 'High-res control', neutral: 167, angry: 3, sad: 15, fear: 6, other: 9, accuracy: '83.5%' },
        { cohort: 'Low-res degraded', neutral: 65, angry: 18, sad: 47, fear: 40, other: 30, accuracy: '32.5%' },
      ],
    },
    scope: [
      'One model and framework (VGG-Face via DeepFace).',
      'Only Neutral-labelled faces, so the audit measures drift away from Neutral.',
      'One degradation level (12×12), applied synthetically rather than captured on real low-cost hardware.',
      '200 images per cohort from a single dataset (FER-2013).',
    ],
    references: 'The paper does not include a reference list.',
    conclusion:
      'Future work should focus on data rather than deeper models: multi-scale training that deliberately injects pixelated and compressed images so models stay neutral across hardware and bandwidth conditions.',
  },
]

// Submitted work is listed separately and never described as published.
export const manuscripts = [
  {
    slug: 'ieee-access-2026-33887',
    title: 'Neutralizing Negative Affect Skew in Low-Bandwidth Facial Emotion Recognition',
    venue: 'IEEE Access',
    reference: 'ACCESS-2026-33887',
    status: 'submitted' as const,
    note: 'The SubtleSense site lists this manuscript (“Contrastive Multi-Task Regularization”) as submitted to IEEE in 2026. Its review status could not be independently verified. It is not published.',
    sourceUrl: 'https://subtlesense.lovable.app/',
  },
]

export const researchExperience = {
  title: 'Independent research on bias in emotion recognition',
  body: [
    'Naiyya’s research asks where emotion-recognition systems fail the people they read, and who carries the cost.',
    'Her published audit shows one concrete failure: low-resolution faces, common on cheap phones and slow networks, are skewed toward negative emotions. That is an infrastructural form of bias, distinct from the demographic bias most studies examine.',
    'She also writes about the limits of emotion tracking for a general audience on Substack, and applies the findings to her product SubtleSense, whose methodology lists cultural variation in affect as a known weak spot.',
  ],
}

export const getPaper = (slug: string) => papers.find((p) => p.slug === slug)
