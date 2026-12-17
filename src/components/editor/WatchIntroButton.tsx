import { PropsWithClassName } from '@/lib/common';
import welcomeIntroStateAtom, {
    WelcomeIntroState,
} from '@/lib/intro/storage/welcomeIntroStateAtom';
import { useTranslation } from '@/lib/i18n';
import classNames from 'classnames';
import { useAtom } from 'jotai';

interface WatchIntroButtonProps {
    disabled?: boolean;
}

export const WatchIntroButton: React.FC<
    PropsWithClassName<WatchIntroButtonProps>
> = ({ className, disabled }) => {
    const { t } = useTranslation();
    const [_, setWelcomeIntroState] = useAtom(welcomeIntroStateAtom);

    return (
        <button
            title={t('introButton.title')}
            disabled={disabled}
            className={classNames(
                'w-7',
                'h-7',
                'text-xl',
                'text-stone-600',
                'font-bold',
                'leading-none',
                'border-2',
                'border-stone-600',
                'rounded-full',
                'hover:text-stone-400',
                'hover:border-stone-400',
                'transition-colors',
                'cursor-pointer',
                'disabled:text-stone-700',
                'disabled:border-stone-700',
                'disabled:cursor-not-allowed',
                className,
            )}
            onClick={() =>
                setWelcomeIntroState(WelcomeIntroState.TOUR_STATE_GREETING_SEEN)
            }
        >
            i
        </button>
    );
};
