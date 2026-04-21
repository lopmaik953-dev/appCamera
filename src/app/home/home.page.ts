import { Component, OnInit } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Storage } from '@ionic/storage-angular';
import { AlertController, ActionSheetController } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {

  photos: { image: string, date: string, caption: string }[] = [];
  private PHOTOS_KEY = 'mis_fotos';

  constructor(
    private storage: Storage,
    private alertCtrl: AlertController,
    private actionSheetCtrl: ActionSheetController
  ) {}

  async ngOnInit() {
    await this.storage.create();
    const saved = await this.storage.get(this.PHOTOS_KEY);
    if (saved) this.photos = saved;
  }

  async showOptions() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Agregar foto',
      buttons: [
        {
          text: 'Tomar foto',
          icon: 'camera-outline',
          handler: () => this.takePicture(CameraSource.Camera)
        },
        {
          text: 'Subir desde galería',
          icon: 'images-outline',
          handler: () => this.takePicture(CameraSource.Photos)
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async takePicture(source: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: source,
    });

    const alert = await this.alertCtrl.create({
      header: 'Agrega una descripción',
      inputs: [
        {
          name: 'caption',
          type: 'text',
          placeholder: 'Escribe algo sobre esta foto...',
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: async (data) => {
            const newPhoto = {
              image: image.dataUrl || '',
              date: new Date().toLocaleDateString(),
              caption: data.caption?.trim() || 'Sin descripción'
            };
            this.photos.unshift(newPhoto);
            await this.storage.set(this.PHOTOS_KEY, this.photos);
          }
        }
      ]
    });
    await alert.present();
  }

  async editCaption(index: number) {
    const alert = await this.alertCtrl.create({
      header: 'Editar descripción',
      inputs: [
        {
          name: 'caption',
          type: 'text',
          value: this.photos[index].caption,
          placeholder: 'Escribe algo sobre esta foto...',
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: async (data) => {
            this.photos[index].caption = data.caption?.trim() || 'Sin descripción';
            await this.storage.set(this.PHOTOS_KEY, this.photos);
          }
        }
      ]
    });
    await alert.present();
  }

  async deletePhoto(index: number) {
    this.photos.splice(index, 1);
    await this.storage.set(this.PHOTOS_KEY, this.photos);
  }
}