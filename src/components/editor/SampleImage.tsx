import { useTranslation } from '@/lib/i18n';
import Image from 'next/image';
import { ReactEventHandler, Ref } from 'react';

interface SampleImageProps {
    width: number;
    height: number;
    onLoad?: ReactEventHandler<HTMLImageElement>;
    ref?: Ref<HTMLImageElement>;
}

export const SampleImage: React.FC<SampleImageProps> = ({
    width,
    height,
    onLoad,
    ref,
}) => {
    const { t } = useTranslation();

    return (
        <Image
            ref={ref}
            preload
            className="hidden"
            src="/images/sunflowers.jpeg"
            alt={t('sampleImage.alt')}
            width={width}
            height={height}
            onLoad={onLoad}
        />
    );
};
