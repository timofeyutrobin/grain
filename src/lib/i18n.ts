import { useAtomValue } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useCallback } from 'react';

export type Locale = 'ru' | 'en-US';

const keysRuOriginal = {
    'language.label': 'Язык',
    'language.russian': 'Русский',
    'language.english': 'Английский',
    'language.russianShort': 'RU',
    'language.englishShort': 'EN',
    'logo.beta': 'Beta',
    'panel.file': 'Файл',
    'panel.close': 'Закрыть',
    'panel.develop': 'Проявить',
    'action.openImage': 'Открыть изображение',
    'action.download': 'Скачать',
    'action.delete': 'Удалить',
    'action.close': 'Закрыть',
    'action.develop': 'Проявка',
    'error.unexpected': 'Непредвиденная ошибка',
    'error.unsupportedImage': 'Тип изображения не поддерживается',
    'error.imageLoadFailed': 'Не удалось загрузить изображение',
    'settings.color': 'Цвет',
    'settings.blackAndWhite': 'Ч/Б',
    'settings.colorMode': 'Цвет',
    'settings.mixWithOriginal': 'Смешать с оригиналом',
    'settings.note': 'Примечание:',
    'settings.lutMixHint':
        'выбранный LUT будет применен к изображению независимо от зернистости.',
    'settings.whiteBalance': 'Баланс белого',
    'settings.temperature': 'Температура',
    'settings.tint': 'Оттенок',
    'settings.lut': 'LUT',
    'settings.choose': 'Выбрать:',
    'settings.lutCredit': 'Автор LUT:',
    'settings.dyeColor': 'Цвет красителя',
    'settings.dyeHintChoose': 'Выберите цвет красителя для каждого канала.',
    'settings.dyeHintUse':
        'Выбранные цвета будут использоваться для окраски зерна.',
    'settings.redChannel': 'Красный канал',
    'settings.greenChannel': 'Зеленый канал',
    'settings.blueChannel': 'Синий канал',
    'settings.saturation': 'Насыщенность',
    'settings.contrast': 'Контраст',
    'settings.sensitivity': 'Светочувствительность',
    'settings.grainSize': 'Размер зерна',
    'settings.grainDensity': 'Плотность зерна',
    'settings.sharpness': 'Резкость',
    'settings.fileFormat': 'Формат файла',
    'settings.more': 'Подробнее',
    'settings.hide': 'Скрыть',
    'preview.microscope': 'Микроскоп',
    'preview.microscopeHint':
        'Показывает структуру зерна под большим увеличением',
    'preview.probabilityDistribution': 'Распределение вероятностей',
    'preview.contrast': 'контраст',
    'preview.inverseSensitivity': 'обратная чувствительность',
    'preview.emulsionLayers': 'Слои эмульсии',
    'preview.grainSize': 'Размер зерна',
    'preview.mean': 'Среднее:',
    'preview.close': 'Закрыть',
    'preview.openPanel': 'Открыть панель предпросмотра',
    'preview.closePanel': 'Закрыть панель предпросмотра',
    'graph.density': 'Плотность',
    'graph.exposure': 'Экспозиция',
    'microscope.loading': 'Загрузка...',
    'loading.alt': 'Загрузка',
    'sampleImage.alt': 'Подсолнухи',
    'colorPicker.restoreDefault': 'Восстановить значение по умолчанию',
    'introButton.title': 'Посмотреть вступление',
    'greeting.hello': 'Привет!',
    'greeting.welcomePrefix': 'Добро пожаловать в',
    'greeting.description':
        'С помощью этого приложения я хочу показать принцип работы фотоэмульсии, а также предоставить инструмент для превращения любой вашей фотографии в виртуальную фотопленку.',
    'greeting.watchIntro':
        'Посмотрите обучающую презентацию, чтобы понять, что здесь происходит!',
    'greeting.start': 'Начать',
    'greeting.skip': 'Пропустить',
    'intro.grain.title': 'Зерно',
    'intro.grain.paragraph':
        'Перед вами кристалл галогенида серебра. Именно его мы называем «зерном». Это главный строительный кирпичик любой фотопленки. Каждое зернышко уникально, но есть кое-что, что их всех объединяет: они чувствительны к свету.',
    'intro.emulsion.title': 'Фотоэмульсия',
    'intro.emulsion.paragraph':
        'Фотоэмульсия — это светочувствительный слой любой фотопленки. Она состоит из множества кристаллов, которые плавают в ней, подобно взвеси. Но что же происходит, когда свет попадает на это облако зерна? Давайте узнаем!',
    'intro.emulsion.button': 'Зажечь свет',
    'intro.exposure.title': 'Экспозиция',
    'intro.exposure.paragraph1':
        'Благодаря устройству камеры и объектива на пленку проецируется изображение.',
    'intro.exposure.paragraph2':
        'Изображение — это поток фотонов, меняющий свою интенсивность в зависимости от яркости объекта, который вы снимаете.',
    'intro.exposure.paragraph3':
        'Как только затвор камеры открывается, свет заливает поверхность пленки. Кристаллы, которые получили много света, активируются. Затем, в процессе проявки, они превращаются в металлическое серебро и чернеют. А те, что остались в тени, смываются при обработке пленки.',
    'intro.exposure.button': 'Активировать зерна',
    'intro.probability.title': 'Вероятность',
    'intro.probability.paragraph':
        'Когда свет попадает на зернышко, оно может активироваться или остаться в исходном состоянии. Это можно представить как случайное событие. Чем больше света попало на зернышко, тем выше вероятность, что оно активируется и станет частью изображения.',
    'intro.probability.formula':
        'В emulsion engine для каждого зернышка используется следующая формула распределения вероятности:',
    'intro.image.title': 'Изображение',
    'intro.image.paragraph1':
        'Перед вами целый пленочный кадр, состоящий из миллионов зерен. В светлых участках изображения зерна больше, и плотность их расположения выше. В тенях зерна почти нет — там изображение остается прозрачным. Из-за разной плотности зерна и формируется целая фотография.',
    'intro.image.paragraph2':
        'Здесь работает закон больших чисел. Распределение вероятностей для каждого отдельного зернышка меняет характер всего изображения.',
    'intro.color.title': 'Цвет',
    'intro.color.paragraph':
        'В цветной фотопленке вместо одного слоя эмульсии целых три. Каждый из них чувствителен только к своему базовому цвету — красному, зеленому или синему. Накладываясь друг на друга, эти слои формируют полноценное цветное изображение.',
    'intro.color.button': 'Наложить слои',
    'intro.colorInversion.paragraph':
        'В реальной жизни цвета на пленке инвертированы. Вместо красного, синего и зеленого вы увидите циан, желтый и пурпурный. Светлые участки станут темными. В этой цифровой симуляции сразу создается оригинальный цвет в формате RGB.',
    'intro.next': 'Далее',
    'intro.try.title': 'Попробуй сам',
    'intro.try.thanks':
        'Спасибо за просмотр вступления! Теперь вы можете перейти в редактор, загрузить свою фотографию и превратить ее в цифровую эмульсию.',
    'intro.try.description':
        'Emulsion Engine не обрабатывает изображение, а создает его заново. Зерна появляются согласно распределению вероятностей. Качество результата напрямую зависит от качества исходной фотографии. Экспериментируйте!',
    'intro.try.button': 'К делу!',
    'intro.back': 'Назад',
    'formula.alt': 'Формула распределения вероятностей',
} as const;

export type TranslationKey = keyof typeof keysRuOriginal;

const translations = {
    ru: keysRuOriginal,

    'en-US': {
        'language.label': 'Language',
        'language.russian': 'Russian',
        'language.english': 'English (US)',
        'language.russianShort': 'RU',
        'language.englishShort': 'EN',
        'logo.beta': 'Beta',
        'panel.file': 'File',
        'panel.close': 'Close',
        'panel.develop': 'Develop',
        'action.openImage': 'Open image',
        'action.download': 'Download',
        'action.delete': 'Delete',
        'action.close': 'Close',
        'action.develop': 'Develop',
        'error.unexpected': 'An unexpected error occurred',
        'error.unsupportedImage': 'This image type is not supported',
        'error.imageLoadFailed': 'Could not load the image',
        'settings.color': 'Color',
        'settings.blackAndWhite': 'B&W',
        'settings.colorMode': 'Color',
        'settings.mixWithOriginal': 'Blend with original',
        'settings.note': 'Note:',
        'settings.lutMixHint':
            'The selected LUT is applied to the image regardless of grain.',
        'settings.whiteBalance': 'White balance',
        'settings.temperature': 'Temperature',
        'settings.tint': 'Tint',
        'settings.lut': 'LUT',
        'settings.choose': 'Choose:',
        'settings.lutCredit': 'LUT credit:',
        'settings.dyeColor': 'Dye color',
        'settings.dyeHintChoose': 'Choose a dye color for each channel.',
        'settings.dyeHintUse':
            'The selected colors will be used to tint the grain.',
        'settings.redChannel': 'Red channel',
        'settings.greenChannel': 'Green channel',
        'settings.blueChannel': 'Blue channel',
        'settings.saturation': 'Saturation',
        'settings.contrast': 'Contrast',
        'settings.sensitivity': 'Light sensitivity',
        'settings.grainSize': 'Grain size',
        'settings.grainDensity': 'Grain density',
        'settings.sharpness': 'Sharpness',
        'settings.fileFormat': 'File format',
        'settings.more': 'More',
        'settings.hide': 'Hide',
        'preview.microscope': 'Microscope',
        'preview.microscopeHint':
            'Shows the grain structure at high magnification',
        'preview.probabilityDistribution': 'Probability distribution',
        'preview.contrast': 'contrast',
        'preview.inverseSensitivity': 'inverse sensitivity',
        'preview.emulsionLayers': 'Emulsion layers',
        'preview.grainSize': 'Grain size',
        'preview.mean': 'Average:',
        'preview.close': 'Close',
        'preview.openPanel': 'Open preview panel',
        'preview.closePanel': 'Close preview panel',
        'graph.density': 'Density',
        'graph.exposure': 'Exposure',
        'microscope.loading': 'Loading...',
        'loading.alt': 'Loading',
        'sampleImage.alt': 'Sunflowers',
        'colorPicker.restoreDefault': 'Restore default',
        'introButton.title': 'Watch the introduction',
        'greeting.hello': 'Hello!',
        'greeting.welcomePrefix': 'Welcome to',
        'greeting.description':
            'This app introduces the principles of photographic emulsion and gives you a tool to turn any photo into virtual film.',
        'greeting.watchIntro':
            'Take a look at the interactive introduction to see how it works!',
        'greeting.start': 'Start',
        'greeting.skip': 'Skip',
        'intro.grain.title': 'Grain',
        'intro.grain.paragraph':
            'This is a silver halide crystal, which we call a “grain.” It is the basic building block of photographic film. Every grain is unique, but they all share one thing: sensitivity to light.',
        'intro.emulsion.title': 'Photographic emulsion',
        'intro.emulsion.paragraph':
            'Photographic emulsion is the light-sensitive layer in film. It contains many crystals suspended throughout it. What happens when light reaches this cloud of grains? Let’s find out!',
        'intro.emulsion.button': 'Turn on the light',
        'intro.exposure.title': 'Exposure',
        'intro.exposure.paragraph1':
            'The camera and lens project an image onto the film.',
        'intro.exposure.paragraph2':
            'An image is a stream of photons whose intensity varies with the brightness of the subject you photograph.',
        'intro.exposure.paragraph3':
            'When the camera shutter opens, light floods the film. Crystals that receive enough light are activated. During development, they turn into metallic silver and darken. Crystals left in shadow are washed away during processing.',
        'intro.exposure.button': 'Activate the grains',
        'intro.probability.title': 'Probability',
        'intro.probability.paragraph':
            'When light reaches a grain, it may activate or remain unchanged. We can think of this as a random event. The more light that reaches a grain, the more likely it is to activate and become part of the image.',
        'intro.probability.formula':
            'Emulsion Engine uses the following probability distribution formula for each grain:',
        'intro.image.title': 'The image',
        'intro.image.paragraph1':
            'Here is a full film frame made up of millions of grains. Bright areas contain more grains, packed more densely. Shadows contain almost no grains, so the image remains transparent there. The varying grain density forms the photograph.',
        'intro.image.paragraph2':
            'This is the law of large numbers at work. The probability distribution of each individual grain shapes the character of the entire image.',
        'intro.color.title': 'Color',
        'intro.color.paragraph':
            'Color film has three emulsion layers instead of one. Each layer is sensitive to one primary color: red, green, or blue. Together, the layers combine to form a full-color image.',
        'intro.color.button': 'Combine the layers',
        'intro.colorInversion.paragraph':
            'In real film, colors are inverted. Instead of red, blue, and green, you see cyan, yellow, and magenta. Bright areas also become dark. This digital simulation creates the original color directly in RGB.',
        'intro.next': 'Next',
        'intro.try.title': 'Try it yourself',
        'intro.try.thanks':
            'Thanks for taking the tour! You can now open the editor, upload your own photo, and turn it into a digital emulsion.',
        'intro.try.description':
            'Emulsion Engine does not process an image; it creates it anew. Grains appear according to a probability distribution. The result depends directly on the quality of the original photo. Experiment!',
        'intro.try.button': 'Let’s go!',
        'intro.back': 'Back',
        'formula.alt': 'Probability distribution formula',
    } satisfies Record<TranslationKey, string>,
};

function isLocale(value: string | null): value is Locale {
    return value === 'ru' || value === 'en-US';
}

function detectBrowserLocale(): Locale {
    if (typeof navigator === 'undefined') {
        return 'en-US';
    }

    const preferredLocale =
        navigator.languages?.find((locale) => /^(ru|en)(-|$)/i.test(locale)) ??
        navigator.language;

    return /^ru(-|$)/i.test(preferredLocale) ? 'ru' : 'en-US';
}

export const localeAtom = atomWithStorage<Locale>('locale', 'en-US', {
    getItem: (key: string, initialValue: Locale): Locale => {
        if (typeof window === 'undefined') {
            return initialValue;
        }

        const storedLocale = window.localStorage.getItem(key);
        return isLocale(storedLocale) ? storedLocale : detectBrowserLocale();
    },
    setItem: (key: string, value: Locale): void => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(key, value);
        }
    },
    removeItem: (key: string): void => {
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(key);
        }
    },
});

export function useTranslation() {
    const locale = useAtomValue(localeAtom);
    const t = useCallback(
        (key: TranslationKey) => translations[locale][key],
        [locale],
    );

    return { locale, t };
}
