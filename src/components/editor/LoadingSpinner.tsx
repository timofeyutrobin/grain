import { PropsWithClassName } from '@/lib/common';
import { useTranslation } from '@/lib/i18n';
import Image from 'next/image';

export const LoadingSpinner: React.FC<PropsWithClassName> = ({ className }) => {
    const { t } = useTranslation();

    return (
        <Image
            className={className}
            src="/loading.webp"
            alt={t('loading.alt')}
            width={300}
            height={300}
            loading="eager"
            preload
            unoptimized
        />
    );
};
