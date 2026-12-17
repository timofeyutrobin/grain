import { Button } from '@/components/button/Button';
import { Card } from '@/components/intro/components/Card';
import { Scene } from '@/components/intro/components/Scene';
import { clamp, PropsWithClassName } from '@/lib/common';
import { useTranslation } from '@/lib/i18n';
import welcomeIntroStateAtom, {
    WelcomeIntroState,
} from '@/lib/intro/storage/welcomeIntroStateAtom';
import { Canvas } from '@react-three/fiber';
import classNames from 'classnames';
import { useAtom } from 'jotai';
import Image from 'next/image';
import { Suspense, useState } from 'react';

export const Intro: React.FC<PropsWithClassName> = ({ className }) => {
    const { t } = useTranslation();
    const [_, setWelcomeIntroState] = useAtom(welcomeIntroStateAtom);
    const text = [
        {
            title: t('intro.grain.title'),
            paragraph: <p>{t('intro.grain.paragraph')}</p>,
            buttonText: null,
        },
        {
            title: t('intro.emulsion.title'),
            paragraph: <p>{t('intro.emulsion.paragraph')}</p>,
            buttonText: t('intro.emulsion.button'),
        },
        {
            title: t('intro.exposure.title'),
            paragraph: (
                <>
                    <p>{t('intro.exposure.paragraph1')}</p>
                    <p>{t('intro.exposure.paragraph2')}</p>
                    <p>{t('intro.exposure.paragraph3')}</p>
                </>
            ),
            buttonText: t('intro.exposure.button'),
        },
        {
            title: t('intro.probability.title'),
            paragraph: (
                <>
                    <p>{t('intro.probability.paragraph')}</p>
                    <p>{t('intro.probability.formula')}</p>
                    <p className="md:flex md:items-center md:justify-around">
                        <Image
                            src="/images/formula.svg"
                            alt={t('formula.alt')}
                            width={300}
                            height={55}
                        />
                        <span className="block text-sm mt-2 md:text-lg">
                            a — {t('preview.contrast')}
                            <br />b — {t('preview.inverseSensitivity')}
                        </span>
                    </p>
                </>
            ),
            buttonText: null,
        },
        {
            title: t('intro.image.title'),
            paragraph: (
                <>
                    <p>{t('intro.image.paragraph1')}</p>
                    <p>{t('intro.image.paragraph2')}</p>
                </>
            ),
            buttonText: null,
        },
        {
            title: t('intro.color.title'),
            paragraph: <p>{t('intro.color.paragraph')}</p>,
            buttonText: t('intro.color.button'),
        },
        {
            title: t('intro.color.title'),
            paragraph: <p>{t('intro.colorInversion.paragraph')}</p>,
            buttonText: t('intro.next'),
        },
        {
            title: t('intro.try.title'),
            paragraph: (
                <>
                    <p>{t('intro.try.thanks')}</p>
                    <p>{t('intro.try.description')}</p>
                </>
            ),
            buttonText: t('intro.try.button'),
        },
    ] as const;
    const stepsCount = text.length;
    const [currentStep, setCurrentStep] = useState(0);

    const header = (
        <div className="flex justify-between align-baseline space-x-8">
            <h2 className="text-xl font-semibold">{text[currentStep].title}</h2>
            <small className="text-xl font-light text-stone-300">
                {currentStep + 1} / {stepsCount}
            </small>
        </div>
    );

    return (
        <div className={classNames('flex flex-col', className)}>
            <header className="bg-zinc-800 md:hidden px-4 py-6">
                {header}
            </header>
            <div className="w-full h-1/2 md:h-full md:min-h-180 md:max-h-1/2">
                <Canvas camera={{ fov: 45, far: 60 }}>
                    <ambientLight />
                    <Suspense>
                        <Scene currentStep={currentStep} />
                    </Suspense>
                </Canvas>
            </div>

            <Card
                className="
                    absolute bottom-0 left-0
                    mt-auto w-full
                    max-h-1/2
                    md:h-auto md:min-h-auto
                    md:bottom-16 md:left-1/2
                    md:-translate-x-1/2
                    md:max-w-2xl md:min-w-md
                    space-y-4 flex flex-col
                "
            >
                <header className="hidden md:block">{header}</header>
                <main className="text-sm md:text-base space-y-2 overflow-y-scroll">
                    {text[currentStep].paragraph}
                </main>
                <footer className="flex justify-between md:mt-6">
                    {currentStep > 0 && (
                        <Button
                            small
                            secondary
                            onClick={() =>
                                setCurrentStep(
                                    clamp(currentStep - 1, 0, stepsCount - 1),
                                )
                            }
                        >
                            {t('intro.back')}
                        </Button>
                    )}
                    <Button
                        className="ml-auto"
                        small
                        onClick={() => {
                            if (currentStep === stepsCount - 1) {
                                setWelcomeIntroState(
                                    WelcomeIntroState.TOUR_STATE_INTRO_SEEN,
                                );
                                return;
                            }

                            setCurrentStep(
                                clamp(currentStep + 1, 0, stepsCount - 1),
                            );
                        }}
                    >
                        {text[currentStep].buttonText ?? t('intro.next')}
                    </Button>
                </footer>
            </Card>
        </div>
    );
};
