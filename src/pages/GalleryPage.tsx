import React from 'react';
import GallerySection from '../components/GallerySection';
import { Editable } from '../AdminContext';
import { useSiteContent } from '../SiteContentContext';
import { LazySection } from '../components/LazySection';

export default function GalleryPage() {
  const { content } = useSiteContent();

  return (
    <div className="pt-20">
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <Editable contentKey="galleries_title" label="Titre Galeries" type="text">
              <h2 className="font-display text-4xl md:text-6xl font-bold text-dark-gray uppercase">
                Galeries <span className="text-gold italic">Photos</span>
              </h2>
            </Editable>
            <Editable contentKey="galleries_desc" label="Description Galeries" type="textarea">
              <p className="text-dark-gray/60 text-lg mt-4 max-w-2xl mx-auto">
                Revivez les moments forts de l'aventure à travers nos galeries photos dédiées.
              </p>
            </Editable>
          </div>

          <LazySection placeholderHeight="400px">
            <GallerySection 
              galleryId="preparation" 
              title={content['gallery_preparation_title'] || "Préparation"} 
              description={content['gallery_preparation_desc'] || "Le grand départ et les préparatifs du raid."} 
            />
          </LazySection>
          
          <LazySection placeholderHeight="400px">
            <GallerySection 
              galleryId="raid" 
              title={content['gallery_raid_title'] || "Le Raid"} 
              description={content['gallery_raid_desc'] || "La traversée du désert et les épreuves du raid."} 
            />
          </LazySection>
          
          <LazySection placeholderHeight="400px">
            <GallerySection 
              galleryId="solidarite" 
              title={content['gallery_solidarite_title'] || "Solidarité"} 
              description={content['gallery_solidarite_desc'] || "La remise des dons et les moments de partage."} 
            />
          </LazySection>

          <LazySection placeholderHeight="400px">
            <GallerySection 
              galleryId="sponsors" 
              title={content['gallery_sponsors_title'] || "Nos Sponsors"} 
              description={content['gallery_sponsors_desc'] || "Ils nous soutiennent dans cette aventure."} 
            />
          </LazySection>
        </div>
      </section>
    </div>
  );
}
