import { useTranslations } from 'next-intl';

const TourismThumbnailPlaceHolder = ({ minHeight = 200 }: { minHeight?: number }) => {
  const t = useTranslations('common');

  return (
    <div
      className="flex flex-col items-center justify-center"
      style={{
        height: '100%',
        width: '100%',
        minHeight,
        backgroundColor: '#EEEDF0',
        border: '2px dashed #9C9CA6',
        borderRadius: '4px',
      }}
    >
      <i className="tabler-plus text-4xl text-gray-400" style={{ marginBottom: '8px' }} />
      <span className="text-gray-400 text-sm">{t('tai_anh')}</span>
    </div>
  );
};

export default TourismThumbnailPlaceHolder;
