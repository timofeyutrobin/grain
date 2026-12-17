import { Button } from '@/components/button/Button';
import { LanguageSelector } from '@/components/LanguageSelector';
import welcomeTourStateAtom, {
    WelcomeIntroState,
} from '@/lib/intro/storage/welcomeIntroStateAtom';
import { useTranslation } from '@/lib/i18n';
import { useAtom } from 'jotai';
import { useEffect, useRef } from 'react';

export const Greeting: React.FC = () => {
    const { t } = useTranslation();
    const [welcomeIntroState, setWelcomeIntroState] =
        useAtom(welcomeTourStateAtom);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (welcomeIntroState === null && !dialog.open) {
            dialog.showModal();
        } else if (welcomeIntroState && dialog.open) {
            dialog.close(welcomeIntroState);
        }
    }, [welcomeIntroState]);

    return (
        <dialog
            className="fixed w-screen h-screen max-w-full max-h-full bg-transparent"
            ref={dialogRef}
            onClose={() => {
                if (
                    dialogRef.current?.returnValue ===
                    WelcomeIntroState.TOUR_STATE_GREETING_SEEN
                ) {
                    setWelcomeIntroState(
                        WelcomeIntroState.TOUR_STATE_GREETING_SEEN,
                    );
                } else {
                    setWelcomeIntroState(
                        WelcomeIntroState.TOUR_STATE_INTRO_SEEN,
                    );
                }
            }}
        >
            <div className="flex w-full h-full">
                <article className="mt-auto w-full text-sm space-y-1.5 md:m-auto md:mt-64 md:max-w-2xl py-6 px-8 md:border md:border-zinc-200 bg-zinc-800 text-zinc-50 md:text-base">
                    <LanguageSelector />
                    <p>{t('greeting.hello')}</p>
                    <p>
                        {t('greeting.welcomePrefix')}{' '}
                        <i className="font-semibold">emulsion engine</i>
                    </p>
                    <p>{t('greeting.description')}</p>
                    <p>{t('greeting.watchIntro')}</p>
                    <footer className="mt-6 flex space-x-4">
                        <Button
                            small
                            onClick={() => {
                                dialogRef.current?.close(
                                    WelcomeIntroState.TOUR_STATE_GREETING_SEEN,
                                );
                            }}
                        >
                            {t('greeting.start')}
                        </Button>
                        <Button
                            small
                            secondary
                            onClick={() => {
                                dialogRef.current?.close(
                                    WelcomeIntroState.TOUR_STATE_INTRO_SEEN,
                                );
                            }}
                        >
                            {t('greeting.skip')}
                        </Button>
                    </footer>
                </article>
            </div>
        </dialog>
    );
};
