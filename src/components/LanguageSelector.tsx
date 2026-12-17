import { PropsWithClassName } from '@/lib/common';
import { localeAtom, useTranslation } from '@/lib/i18n';
import classNames from 'classnames';
import { useSetAtom } from 'jotai';

export const LanguageSelector: React.FC<PropsWithClassName> = ({
    className,
}) => {
    const { locale, t } = useTranslation();
    const setLocale = useSetAtom(localeAtom);

    return (
        <div
            className={classNames(
                'flex items-center justify-center gap-3',
                className,
            )}
            role="group"
            aria-label={t('language.label')}
        >
            <button
                type="button"
                className={classNames(
                    'text-xs underline cursor-pointer',
                    locale === 'ru' ? 'font-bold text-white' : 'text-zinc-400',
                )}
                aria-label={t('language.russian')}
                aria-pressed={locale === 'ru'}
                onClick={() => setLocale('ru')}
            >
                {t('language.russianShort')}
            </button>
            <span aria-hidden="true" className="text-zinc-500 cursor-default">
                /
            </span>
            <button
                type="button"
                className={classNames(
                    'text-xs underline cursor-pointer',
                    locale === 'en-US'
                        ? 'font-bold text-white'
                        : 'text-zinc-400',
                )}
                aria-label={t('language.english')}
                aria-pressed={locale === 'en-US'}
                onClick={() => setLocale('en-US')}
            >
                {t('language.englishShort')}
            </button>
        </div>
    );
};
