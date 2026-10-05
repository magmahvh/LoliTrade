// Сгенерировано из руководства TechnoMagicRPG: https://technomagicrpg.gitbook.io/tmr-guides/blood-magic/ritualy

export interface RitualReagent {
  name: string;
  effect: string;
}

export interface RitualImage {
  url: string;
  caption?: string | null;
}

export interface RitualGuideDetail {
  guideName: string;
  activationCost?: string | null;
  crystal?: string | null;
  upkeep?: string | null;
  note?: string | null;
  description: string;
  reagents: RitualReagent[];
  images: RitualImage[];
  additionalItems: string[];
}

export const RITUAL_GUIDES: Record<string, RitualGuideDetail> = {
  "AW001Water": {
    "guideName": "Ritual of the Full Spring",
    "activationCost": "500 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "25 LP/операция",
    "note": null,
    "description": "Создаёт источник воды над ритуальным камнем мастера. Когда источник воды пропадёт, то ритуал автоматически создаст новый.",
    "reagents": [
      {
        "name": "Aquasalus",
        "effect": "Увлажняет всю почву в пределах области 9 x 7 x 9"
      },
      {
        "name": "Offensa",
        "effect": "Дает утопление всем мобам в радиусе 10 блоков"
      },
      {
        "name": "Crystallos",
        "effect": "Создает снег и лед вокруг ритуала в области 5 x 5 x 5"
      },
      {
        "name": "Sanctus",
        "effect": "Наполняет резервуар над Ритуальным Камнем Мастера водой."
      },
      {
        "name": "Reductus",
        "effect": "Дает владельцу ритуала иммунитет к эффекту утопления"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/full_spring.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW002Lava": {
    "guideName": "Serenade of the Nether",
    "activationCost": "10000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "500 LP/операция",
    "note": null,
    "description": "Создаёт источник лавы над ритуальным камнем мастера. Когда источник воды пропадёт, то ритуал автоматически создаст новый.",
    "reagents": [
      {
        "name": "Sanctus",
        "effect": "Заполняет резервуар лавой над Ритуальным Камнем Мастера"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/nether_lava.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW003GreenGrove": {
    "guideName": "Ritual of the Green Grove",
    "activationCost": "1000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "20 LP/сек",
    "note": null,
    "description": "Даёт эффект удобрения к растениям в области 3х3 на два блока выше ритуала. Потребляет LP пока в области есть растения.",
    "reagents": [
      {
        "name": "Terrae",
        "effect": "Ускоряет рост урожая"
      },
      {
        "name": "Orbis Terrae",
        "effect": "Ускоряет рост урожая"
      },
      {
        "name": "Aquasalus",
        "effect": "Увлажняет блоки"
      },
      {
        "name": "Virtus",
        "effect": "Увеличивает дальность Ритуала до 9х9"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/green_grove.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW004Interdiction": {
    "guideName": "Interdiction Ritual",
    "activationCost": "1000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "1 LP/операция",
    "note": null,
    "description": "Ритуал отталкивает мобов в области 10x10x10. Перемещение моба стоит примерно 1 LP, хотя стоимость, по-видимому, зависит от скорости моба.",
    "reagents": [
      {
        "name": "Magicales",
        "effect": "ритуал работает на игроков"
      },
      {
        "name": "Эфир",
        "effect": "ритуал работает на предметы"
      }
    ],
    "images": [],
    "additionalItems": []
  },
  "AW005Containment": {
    "guideName": "Ritual of Containment",
    "activationCost": "2000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "1 LP/сек",
    "note": null,
    "description": "Притягивает мобов к Ритуальному Камню Мастера в области 5x5x5.\n**Ритуал будет хорошо сочетаться с ритуалом Well of Suffering**.",
    "reagents": [
      {
        "name": "Terrae",
        "effect": "увеличивает область до 10x10x10"
      },
      {
        "name": "Crepitous",
        "effect": "предотвращает взрыв криперов"
      }
    ],
    "images": [],
    "additionalItems": []
  },
  "AW006Binding": {
    "guideName": "Ritual of Binding",
    "activationCost": "5000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Чтобы создать предмет вам нужно сбросить нужный предмет на ритуальный камень мастера и активировать ритуал. За 1 активацию ритуала можно создать только 1 предмет из рецепта. **Рекомендуется включить магнит, так как после трансформации предмет выпадет на землю!**",
    "reagents": [],
    "images": [
          {
                "url": "/bloodmagic/rituals/binding_scheme.png",
                "caption": "Схема ритуала"
          },
          {
                "url": "/bloodmagic/rituals/binding_ingame.jpg",
                "caption": "Пример в игре"
          }
    ],
    "additionalItems": []
  },
  "AW007Unbinding": {
    "guideName": "Ritual of Unbinding",
    "activationCost": "30000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Работает по той же механике, что и Ritual Of Binding. Скидываете нужный предмет на Ритуальный Камень Мастера и активируете ритуал.",
    "reagents": [
      {
        "name": "Sanctus",
        "effect": "Ритуал будет отвязывать предметы от кровавой сети."
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/unbinding.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW008HighJump": {
    "guideName": "Ritual of the High Jump",
    "activationCost": "1000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "5 LP/операция",
    "note": null,
    "description": "Подбрасывает любую сущность на 12 блоков в воздух. Если сущность упадёт на Ритуальный Камень Мастера, то урон от падения будет аннулирован.",
    "reagents": [
      {
        "name": "Эфир",
        "effect": "Увеличивает высоту броска"
      },
      {
        "name": "Terrae",
        "effect": "Увеличивает диапазон предотвращения урона от падения"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/high_jump.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW009Magnetism": {
    "guideName": "Ritual of Magnetism",
    "activationCost": "5000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "50 LP/операция",
    "note": null,
    "description": "Ищет руды в области 3х3 под ним вплоть до бедрока. Когда он что-то находит, он телепортирует блок в куб 3x3x3 над Ритуальным Камнем Мастера. Каждый телепортированный блок стоит 50 LP. Блоки телепортируются со скоростью: 1 блок каждые 40 тиков (2 секунды).\n\nRitual of Magnetism можно объединить с Ritual of the Crusher для создания автоматизированной системы добычи полезных ископаемых.",
    "reagents": [
      {
        "name": "Terrae",
        "effect": "Увеличивает зону поиска до 7x7"
      },
      {
        "name": "Orbis Terrae",
        "effect": "Увеличивает зону поиска до 12x12"
      },
      {
        "name": "Terrae + Orbis Terrae",
        "effect": "Увеличивает зону поиска до 31x31"
      },
      {
        "name": "Potentia",
        "effect": "Увеличивает скорость до 10 тиков (0.5 секунды)"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/magnetism.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW010Crusher": {
    "guideName": "Ritual of the Crusher",
    "activationCost": "2500 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "7 LP/операция",
    "note": null,
    "description": "Вскапывает блоки из куба 3x3x3 прямо под Ритуальным Камнем Мастера и помещает их в инвентарь над ним.\nRitual of the Crusher можно объединить с Ritual of Magnetism для создания автоматизированной системы добычи полезных ископаемых.",
    "reagents": [
      {
        "name": "Orbis Terrae",
        "effect": "Удача I"
      },
      {
        "name": "Potentia",
        "effect": "Удача I"
      },
      {
        "name": "Virtus",
        "effect": "Удача I"
      },
      {
        "name": "Orbis Terrae + Potentia + Virtus",
        "effect": "Удача III"
      },
      {
        "name": "Crystallos",
        "effect": "Шёлковое касание"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/crusher.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW011Speed": {
    "guideName": "Ritual of Speed",
    "activationCost": "1000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "5 LP/операция",
    "note": null,
    "description": "Толкает любое существо над ним примерно на 32 блока в направлении руны сумерек. Проблема ритуала в том, что он строится всегда в одном направлении. Поэтому, чтобы указать своё направление, возможно, придётся строить ритуал вручную.",
    "reagents": [
      {
        "name": "Эфир",
        "effect": "Увеличивает дальность броска"
      },
      {
        "name": "Terrae",
        "effect": "Уменьшает дальность броска"
      },
      {
        "name": "Reductus",
        "effect": "Убирает урон от падения во время броска"
      },
      {
        "name": "Tenebrae",
        "effect": "Ритуал будет подбрасывать только взрослых животных"
      },
      {
        "name": "Sanctus",
        "effect": "Ритуал будет подбрасывать только детёнышей животных"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/speed.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW012AnimalGrowth": {
    "guideName": "Ritual of the Shepherd",
    "activationCost": "10000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "400 LP/операция",
    "note": null,
    "description": "Сокращает время, необходимое для созревания животных, с 20 до 3 минут",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW013Suffering": {
    "guideName": "Well Of Suffering",
    "activationCost": "50000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "2 LP/операция",
    "note": "Отличный способ получения крови на среднем этапе развития",
    "description": "Наносит 1 очко урона всем существам в радиусе 6 блоков включая Ритуальный Камень Мастера. Этот урон преобразуется в Эссенцию Жизни и направляется в Алтарь Крови, который расположен в радиусе 6 блоков. Каждое очко нанесенного урона стоит 2 LP из Кровавой сети активатора и генерирует 10 LP на Алтаре. Если в уровни алтаря входят руны жертвоприношения, то ритуал также получит бонус. Если Алтарь полон или Алтаря нет, Ритуал ничего не делает. Если в радиусе действия несколько Алтарей, только один из них будет заполнен. Ритуал скорее выберет алтарь под ним, чем над ним. Имейте это в виду при использовании нескольких алтарей.",
    "reagents": [
      {
        "name": "Potentia",
        "effect": "Увеличивает вертикальный диапазон до 20. Общий диапазон (11x20x11)"
      },
      {
        "name": "Tennebrae",
        "effect": "Увеличивает количество LP в 2 раза."
      },
      {
        "name": "Offensa",
        "effect": "Увеличивает LP и количество урона в 2 раза."
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/suffering.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW014Regen": {
    "guideName": "Ritual of Regeneration",
    "activationCost": "25000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "20-200 LP/операция",
    "note": null,
    "description": "Ритуал регенерации применяет регенерацию длительностью 2 секунды к любому объекту в радиусе 6 блоков (диаметр 11 блоков). Это стоит 200 LP для игроков и 20 LP для других объектов. Регенерация применяется только в том случае, если у Entity еще нет максимального здоровья.\nФорма ритуала такая, что его можно частично перекрыть ритуалами Well of Suffering или Ritual of the Feathered Knife, для экономии места и красоты.",
    "reagents": [
      {
        "name": "Reductus",
        "effect": "Регенерация будет работать только для игроков"
      },
      {
        "name": "Virtus",
        "effect": "Повышает уровень регенерации, но увеличивает стоимость LP в 3 раза"
      },
      {
        "name": "Praesidium",
        "effect": "Увеличивает радиус действия в 3 раза."
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/regeneration.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW015FeatheredKnife": {
    "guideName": "Ritual of the Feathered Knife",
    "activationCost": "50000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "20 LP/операция",
    "note": null,
    "description": "Ищет игроков в области 31x31x41, наносит им один урон и создает 100 LP на ближайшем Кровавом Алтаре. Этот эффект распространяется на любые Руны Самопожертвования вокруг Алтаря.\n\nРитуал не уменьшит здоровье игрока ниже 3 сердец.\n\nРитуал можно комбинировать с Ritual of Regeneration для более продуктивной добычи крови.",
    "reagents": [
      {
        "name": "Sanctus",
        "effect": "Не снижает здоровье ниже 7 сердец"
      },
      {
        "name": "Reductus",
        "effect": "Уменьшает диапазон до 17x17x17"
      },
      {
        "name": "Magicales",
        "effect": "Ритуал работает только на активатора"
      },
      {
        "name": "Potentia",
        "effect": "Удваивает скорость ритуала"
      }
    ],
    "images": [],
    "additionalItems": []
  },
  "AW016FeatheredEarth": {
    "guideName": "Ritual of the Feathered Earth",
    "activationCost": "100000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Убирает урон от падения в области of 41x41x61",
    "reagents": [
      {
        "name": "Эфир",
        "effect": "Увеличивает вертикальный диапазон до 60"
      },
      {
        "name": "Terrae",
        "effect": "Увеличивает горизонтальный диапазон до 30"
      },
      {
        "name": "Orbis Terrae",
        "effect": "Увеличивает горизонтальный диапазон до 45"
      },
      {
        "name": "Terrae + Orbis Terrae",
        "effect": "Увеличивает горизонтальный диапазон до 64"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/feathered_earth.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW017Gaia": {
    "guideName": "Ritual of Gaia's Transformation",
    "activationCost": "1000000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": null,
    "note": "Ритуал может взаимодействовать с модом Forestry!",
    "description": "Вокруг ритуального камня мастера расставьте 8 Тайных Постаментов . Чтобы изменять параметры биома на эти постаменты нужно выкладывать определённые ресурсы, в зависимости от нужных вам условий.",
    "reagents": [],
    "images": [
          {
                "url": "/bloodmagic/rituals/gaia_transformation.png",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW018Condor": {
    "guideName": "Reverence of the Condor",
    "activationCost": "1000000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "В области 41х41х61 **постоянно** даёт игроку эффект Flight на 1 секунду. С помощью которого вы можете летать как в креативе. Также убирает урон от падения в пределах действия.",
    "reagents": [
      {
        "name": "Эфир",
        "effect": "Увеличивает продолжительность баффа полета до 30 секунд."
      }
    ],
    "images": [],
    "additionalItems": []
  },
  "AW019FallingTower": {
    "guideName": "Mark of the Falling Tower",
    "activationCost": "1 000 000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": "Однократно при призыве метеорита",
    "note": "Призывает с неба метеорит из полезных руд",
    "description": "Призывает с неба метеорит, состоящий из ценных руд и камня. Перед активацией на Ритуальный Камень Мастера необходимо бросить фокусирующий предмет (железный блок, золотой блок, алмазный блок или звезду Незера). Размер и состав падающего метеорита зависят от брошенного предмета. Внимание: падение метеорита вызывает мощный взрыв и разрушает блоки на месте падения, поэтому ритуал рекомендуется строить вдалеке от основной базы или укреплять чанк защитными блоками.",
    "reagents": [],
    "images": [],
    "additionalItems": [
      "Фокусирующий блок (блок железа / золота / алмаза / звезда Незера)"
    ]
  },
  "AW020BalladOfAlchemy": {
    "guideName": "Ballad of Alchemy",
    "activationCost": "20000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "60 LP за операцию + стоимость крафта",
    "note": null,
    "description": "Поместите кровавый шар (**привязанный**) в установку. Сундук напротив установки является **выходным**. Сундуки с других сторон - **входные**. Поместите предмет, который вы хотите создать в **кровавый алтарь** над ритуальным камнем мастера и положите компоненты для крафта во **входные** сундуки.",
    "reagents": [
      {
        "name": "Potentia",
        "effect": "Ускоряет работу в 5 раз"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/ballad_alchemy.png",
                "caption": "Схема расстановки сундуков"
          }
    ],
    "additionalItems": [
      "Алтарь крови\\",
      "Сундук (минимум 2)\\",
      "Алхимическая и химическая установка\\"
    ]
  },
  "AW021Expulsion": {
    "guideName": "Aura of Expulsion",
    "activationCost": "1000000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "1 000 LP",
    "note": null,
    "description": "Случайным образом телепортирует любого другого игрока, не внесенного в **\"белый список\"**, из кубической области 51x51x51 на расстояние 100 блоков. Чтобы добавить людей в **«белый список»**, поместите шар крови, принадлежащий игроку, в сундук поверх главного ритуального камня.",
    "reagents": [
      {
        "name": "Tenebrae",
        "effect": "эффект будет действовать на все entity."
      },
      {
        "name": "Virtus",
        "effect": "увеличивает дальность телепорта entity до 300 блоков."
      },
      {
        "name": "Potentia",
        "effect": "увеличивает дальность телепортации до 101x101x101 блоков."
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/aura_expulsion.jpg",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW022Supression": {
    "guideName": "Dome of Suppression",
    "activationCost": "10000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "80 LP/секунду",
    "note": null,
    "description": "Во время действия временно удаляет жидкости в сфере радиусом 10 блоков",
    "reagents": [
      {
        "name": "Эфир",
        "effect": "Увеличивает радиус до 20"
      },
      {
        "name": "Aquasalus",
        "effect": "Увеличивает радиус до 15"
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/dome_suppression.jpg",
                "caption": "Схема ритуала"
          }
    ],
    "additionalItems": []
  },
  "AW023Zephyr": {
    "guideName": "Call of the Zephyr",
    "activationCost": "5 LP",
    "crystal": null,
    "upkeep": "5 LP за каждые 64 предмета",
    "note": null,
    "description": "Ритуал собирает предметы из мира в кубе 21x21x21 и помещает эти предметы в инвентарь прямо над Ритуальным камнем мастера.",
    "reagents": [
      {
        "name": "Reductus",
        "effect": "добавляет задержку в 60 тиков перед сбором предметов."
      }
    ],
    "images": [],
    "additionalItems": []
  },
  "AW024Harvest": {
    "guideName": "Reap of the Harvest Moon",
    "activationCost": "20000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "40 LP/1 растение",
    "note": null,
    "description": "Ищет растения в радиусе 9x9x9 блоков и ломает их, если растение выросло. Если из растения выпало семечко, то ритуал его автоматически посадит. **Обратите внимание!**\n\n* **Выпавшие культуры ритуал НЕ собирает**. \n* Ритуал не рубит деревья.\n\nПлощадь поиска можно увеличить, разместив под Ритуальным Камнем Мастера драгоценные блоки (x y z):\n\n* Алмазный блок — 31x9x31\n* Золотой блок — 21x9x21\n* Железный блок — 13x9x13",
    "reagents": [
      {
        "name": "Terrae",
        "effect": "Ритуал будет работать с блоком грязи"
      }
    ],
    "images": [],
    "additionalItems": []
  },
  "AW025Conduit": {
    "guideName": "Cry of the Eternal Soul",
    "activationCost": "2000000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": "2 LP за операцию",
    "note": null,
    "description": "Ритуал устанавливается вокруг кровавого алтаря. **Пока он активен устанавливает владельцу 1 сердце**.",
    "reagents": [
      {
        "name": "Sanctus",
        "effect": "Устанавливает владельцу 3 сердца. Работает раз в 10 секунд."
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/cry_eternal_soul_scheme.png",
                "caption": "Схема ритуала"
          },
          {
                "url": "/bloodmagic/rituals/cry_eternal_soul_altar.png",
                "caption": "Положение кровавого алтаря"
          }
    ],
    "additionalItems": []
  },
  "AW026Ellipsoid": {
    "guideName": "Focus of the Ellipsoid",
    "activationCost": "25000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "20",
    "note": null,
    "description": "Поставьте 2 сундука. 1 над и 1 под Ритуальный Камень Мастера. В нижний сундук положите блоки, из которых будет строиться Эллипсоид. В верхний сундук выложите определённое количество предметов (в первые 3 слота) для обозначения радиуса:\n\n* Слот 1 — радиус x\n* Слот 2 — радиус y\n* Слот 3 — радиус z",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW027Evaporation": {
    "guideName": "Song of Evaporation",
    "activationCost": "20000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Ищет через воздушные блоки любые жидкости, вытесненные Сигилом Подавления или Ритуалом Dome of Supression в области 19x19x19. Любая вытесненная жидкость, которую он находит, уничтожается. Это разовая операция.",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW028SpawnWard": {
    "guideName": "Ward of Sacrosanctity",
    "activationCost": "150000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "300 LP/сек",
    "note": null,
    "description": "Предотвращает появление враждебных мобов в пределах куба 63x63x63",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW029VeilOfEvil": {
    "guideName": "Veil of Evil",
    "activationCost": "150000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "20 LP/сек",
    "note": null,
    "description": "Позволяет враждебным мобам появляться независимо от уровня освещенности в кубе 65x65x65.",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW030FullStomach": {
    "guideName": "Requiem of the Satiated Stomach",
    "activationCost": "100000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "100 LP/операция",
    "note": null,
    "description": "Ищет еду в инвентаре над Ритуальным Камнем Мастера и кормит ей игроков в области 33x33x33. Ритуал применяет только насыщение потребляемого предмета. Это предотвратит уменьшение шкалы голода игрока, но **не заполнит** ее обратно.",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW031Convocation": {
    "guideName": "Convocation of the Damned",
    "activationCost": "15000000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Заполните реагентами 8 Кристальных колпаков и расставьте их по 1 на каждой колонне. Вокруг ритуального камня мастера расставьте 4 Алхимических реле (см. схему ниже). Свяжите Колпаки с Реле, а сами реле к ритуальному камню мастера с помощью [Алхимического маршрутизатора](/tmr-guides/blood-magic/alkhimiya.md).\n\nПоместите Кровавый алтарь поверх Ритуального Камня Мастера.\n\nКак только ритуал будет активирован и все реагенты будут поглощены, используйте **кристалл демона**, чтобы вызвать демона поверх Ритуального Камня Мастера. Затем убейте демона на кровавом алтаре, используя **Кинжал жертвоприношения**.",
    "reagents": [],
    "images": [
          {
                "url": "/bloodmagic/rituals/convocation_relay.png",
                "caption": "Расстановка алхимических реле"
          },
          {
                "url": "/bloodmagic/rituals/convocation_belljar.png",
                "caption": "Расположение колоколов и алтаря"
          }
    ],
    "additionalItems": [
      "8x Кристальный колпак",
      "4x Алхимическое реле",
      "Кровавый алтарь",
      "Кристалл демона",
      "Кинжал жертвоприношения"
    ]
  },
  "AW032Symmetry": {
    "guideName": "Symmetry of the Omega",
    "activationCost": "15000000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Прежде чем активировать Ритуал, вам необходимо выполнить несколько шагов:\n\n* Вы должны носить Связанную Броню .\n* В ритуальной структуре есть 4 отверстия для Кристальных Колпаков. Поместите в 2 из них поместите Колпаки с необходимыми реагентами. Остальные отверстия нужно закрыть любыми блоками.\n* Необходимо сделать закрытую комнату из блоков на структуре ритуала. Игрок должен быть внутри. Размер помещения не должен быть больше 5 блоков от центра ритуала. То есть внутренняя площадь комнаты не должна превышать 9х9х4 (ширина × длина × высота).\n* Чтобы усилить эффекты омега-брони, следует использовать глифы вместо обычных блоков для постройки комнаты.\n* Потолок комнаты должен быть полностью закрыт стеклом.",
    "reagents": [],
    "images": [
          {
                "url": "/bloodmagic/rituals/symmetry_omega_1.png",
                "caption": "Нижний уровень структуры"
          },
          {
                "url": "/bloodmagic/rituals/symmetry_omega_2.png",
                "caption": "Верхний уровень структуры"
          }
    ],
    "additionalItems": []
  },
  "AW033Stalling": {
    "guideName": "Duet of the Fused Souls",
    "activationCost": "15000000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": "5 000 LP/сек",
    "note": null,
    "description": "Ритуал сделан так, чтобы внутри него работал маяк уровня 4 , маяк должен быть активен, чтобы ритуал вступил в силу. Ритуал потребляет 5000 LP/сек, чтобы предотвратить истощение реагентов, в результате чего Омега броня прослужит бесконечно и воздействует на игрока только тогда, когда он находится в пределах диапазона маяка, используемого в ритуале.",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW034Crafting": {
    "guideName": "Rhythm of the Beating Anvil",
    "activationCost": "15000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": "10 LP/операция",
    "note": null,
    "description": "Прежде чем активировать Ритуал, вам необходимо выполнить несколько шагов:\n\n* Поставьте пьедесталы и сундуки в тех местах, как показано.\n* Ставьте предметы на пьедесталы согласно рецепту. Нижняя часть рецепта со стороны водяного камня.\n\nСундук, отмеченный камнем воды - выход, там будет готовая продукция. Остальные три сундука предназначены для сырья.",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW035PhantomHands": {
    "guideName": "Orchestra of the Phantom Hands",
    "activationCost": "10000 LP",
    "crystal": "Слабый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "Механику ритуала довольно сложно описать, но прочитать вы её можете здесь:\n[Orchestra of the Phantom Hands](https://ftbwiki.org/Orchestra_of_the_Phantom_Hands)",
    "reagents": [],
    "images": [],
    "additionalItems": []
  },
  "AW036SphereIsland": {
    "guideName": "Blood of the New Moon",
    "activationCost": "10000 LP",
    "crystal": "Пробуждённый Кристалл Активации",
    "upkeep": null,
    "note": null,
    "description": "После активации ритуала требуется инвентарь (например, сундук), который нужно поместить над Ритуальным камнем Мастера. Этот инвентарь используется для определения настроек ритуалов:\n\n* Первый слот устанавливает радиус ритуала, но ограничен максимальным размером 32.\n* Второй слот определяет расстояние выше/ниже ритуала, на которое/от которого должны перемещаться блоки. Эта сумма должна быть как минимум на 3 больше, чем сумма в первом слоте.",
    "reagents": [
      {
        "name": "Terrae",
        "effect": "Ставит землю в месте кратера."
      }
    ],
    "images": [
          {
                "url": "/bloodmagic/rituals/blood_new_moon_scheme.png",
                "caption": "Схема ритуала"
          },
          {
                "url": "/bloodmagic/rituals/blood_new_moon_chest.png",
                "caption": "Пример настройки в сундуке"
          }
    ],
    "additionalItems": []
  }
};

export const RITUAL_GENERAL_INSTRUCTIONS = {
  sourceUrl: "https://technomagicrpg.gitbook.io/tmr-guides/blood-magic/ritualy",
  sourceName: "TechnoMagicRPG Guides (GitBook)",
  construction: [
    "Для постройки любого ритуала нужен 1 Ритуальный камень мастера (в центре) и набор цветных ритуальных камней.",
    "Используйте Предсказатель Ритуала (Ritual Diviner): комбинация Shift + ПКМ переключает ритуалы, а клик ПКМ по Ритуальному камню мастера автоматически строит структуру из камней в инвентаре.",
    "1-й уровень Предсказателя строит базовые руны, 2-й уровень может ставить руны сумерек, а 3-й — руны сумерек и рассвета.",
    "Для мгновенного демонтажа ритуала используйте Ritual Dismantler (ПКМ по мастер-камню)."
  ],
  activation: [
    "Активация производится кликом ПКМ кристаллом активации по Ритуальному камню мастера.",
    "Обязательно привяжите Кристалл Активации к своей Кровавой Сети (Shift + ПКМ перед использованием).",
    "Слабый кристалл активации подходит для базовых ритуалов, а Пробуждённый кристалл активации работает для всех ритуалов без исключения.",
    "Чтобы выключить работающий ритуал, подайте сигнал красного камня (редстоун) на Ритуальный Камень Мастера."
  ]
};
