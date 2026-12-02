# Backend API — Coding Standard & Conventions

> Dibuat berdasarkan analisis langsung terhadap codebase di `backend-api/src`.
> Stack: **NestJS** + **Sequelize ORM** + **Bun runtime** + **Joi** untuk validasi.

---

## 1. Struktur Direktori

```
src/
├── app.module.ts           # Root module
├── main.ts                 # Entry point
├── cores/                  # Shared/infrastructure layer
│   ├── configs/            # Konfigurasi (Sequelize, Router)
│   ├── decorators/         # Custom param decorators
│   ├── exceptions/         # Custom exception filters
│   ├── guards/             # Auth guards (JWT, Local)
│   ├── helpers/            # Utility classes (Response, QueryBuilder, S3, Joi)
│   ├── interceptions/      # Interceptors
│   ├── modules/            # Shared modules (e.g. ResponseModule)
│   ├── strategies/         # Passport strategies (JWT, Local)
│   └── validators/
│       └── pipes/          # Joi validation pipes
└── features/               # Domain/feature layer
    ├── auth/
    │   ├── dto/
    │   ├── validations/
    │   │   ├── params/
    │   │   └── requests/
    │   ├── auth.controller.ts
    │   ├── auth.module.ts
    │   └── auth.service.ts
    └── user/
        ├── dto/
        ├── entities/
        ├── enums/
        ├── validations/
        │   └── requests/
        ├── user.controller.ts
        ├── user.module.ts
        └── user.service.ts
```

Setiap **feature baru** wajib mengikuti struktur folder di atas.

---

## 2. Penamaan File & Folder

| Tipe           | Konvensi                         | Contoh                          |
| -------------- | -------------------------------- | ------------------------------- |
| Folder feature | `kebab-case`                     | `user/`, `export-report/`       |
| Controller     | `[feature].controller.ts`        | `user.controller.ts`            |
| Service        | `[feature].service.ts`           | `user.service.ts`               |
| Module         | `[feature].module.ts`            | `user.module.ts`                |
| Entity         | `[feature].entity.ts`            | `user.entity.ts`                |
| DTO            | `[action]-[feature].dto.ts`      | `update-user.dto.ts`            |
| Enum           | `[feature]-[type].enum.ts`       | `user-role.enum.ts`             |
| Validation     | `[action]-[feature].request.ts`  | `update-user.request.ts`        |
| Param Validator| `[feature]-[field].param.ts`     | `user-id.param.ts`              |
| Helper         | `[name].helper.ts`               | `response.helper.ts`            |
| Guard          | `[name]-auth.guard.ts`           | `jwt-auth.guard.ts`             |
| Strategy       | `[name].strategy.ts`             | `jwt.strategy.ts`               |

---

## 3. Module

### Struktur standar sebuah module:

```typescript
@Module({
  imports: [SequelizeModule.forFeature([User])],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
```

- `SequelizeModule.forFeature([Entity])` wajib ada bila module punya entity sendiri.
- Jika service perlu dipakai module lain, tambahkan `exports: [UserService]`.

---

## 4. Controller

```typescript
@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  // GET list — tanpa guard jika publik
  @Get()
  findAll(@Query() query: any) {
    return this.userService.findAll(query);
  }

  // GET by ID — gunakan JoiValidationParamPipe di @Param
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(
    @Param('id', new JoiValidationParamPipe(entityIdParamSchema))
    entity: EntityModel,
  ) {
    return this.userService.findOne(entity);
  }

  // POST body — gunakan JoiValidationPipe di @Body
  @Post()
  create(
    @Body(new JoiValidationPipe(createSchema)) dto: CreateDto,
  ) {
    return this.userService.create(dto);
  }

  // Akses user yang sedang login — gunakan @CurrentUser()
  @UseGuards(JwtAuthGuard)
  @Put()
  update(
    @Body(new JoiValidationParamPipe(updateSchema)) dto: UpdateDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.update(user, dto);
  }
}
```

**Aturan:**
- `@Controller()` tanpa path string — path diatur dari `router.config.ts`.
- Guard selalu ditulis **di atas** HTTP method decorator.
- Param yang merupakan foreign key / primary key: gunakan `JoiValidationParamPipe` → schema **langsung me-resolve ke entity** (bukan hanya ID).
- Body payload: gunakan `JoiValidationPipe`.
- User terautentikasi diambil via `@CurrentUser()` decorator.

---

## 5. Service

```typescript
@Injectable()
export class UserService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly response: ResponseHelper,
    private readonly sequelize: Sequelize,
  ) {}

  // READ — gunakan QueryBuilderHelper
  async findAll(query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.userModel,
        query,
      ).getResult();

      return this.response.success({ count, users: data }, 200, 'Successfully get users');
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  // WRITE — selalu gunakan transaction
  async create(dto: CreateDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const data = await this.model.create({ ...dto }, { transaction });
      await transaction.commit();
      return this.response.success(data, 200, 'Successfully created');
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  // SIMPLE READ (entity sudah di-resolve di pipe)
  async findOne(entity: User) {
    return this.response.success(entity, 200, 'Successfully get user');
  }

  // DELETE
  async remove(entity: User) {
    await entity.destroy();
    return this.response.success({}, 200, 'Successfully delete');
  }
}
```

**Aturan:**
- Semua operasi **write** (create/update/delete) wajib dibungkus `transaction`.
- Selalu `transaction.rollback()` di blok `catch`.
- Gunakan `this.response.success()` dan `this.response.fail()` — **jangan** return plain object atau throw error manual.
- Untuk list, gunakan `QueryBuilderHelper` (mendukung filter, pagination, search, sorting otomatis).

---

## 6. ResponseHelper

```typescript
// Sukses
this.response.success(data, statusCode, message?)
// → { data, statusCode, message }

// Gagal
this.response.fail(error, statusCode)
// → throw new HttpException({ statusCode, message, error }, statusCode)
// Format response:
// {
//   "statusCode": 400,
//   "message": "Something went wrong",
//   "error": "BAD_REQUEST"
// }
```

> `error` bisa berupa `string` (langsung jadi `message`) atau `Error` object (diambil `error.message`-nya).

**Standar message string (Bahasa Inggris):**

| Operasi  | Message                         |
| -------- | ------------------------------- |
| GET all  | `'Successfully get [resources]'` |
| GET one  | `'Successfully get [resource]'`  |
| POST     | `'Successfully created [resource]'` |
| PUT      | `'Successfully updated [resource]'` |
| DELETE   | `'Successfully delete [resource]'`  |

---

## 7. Entity (Sequelize-Typescript)

```typescript
@Table({
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,           // soft delete selalu aktif
  tableName: 'table_name',  // snake_case
  modelName: 'table_name',
})
@DefaultScope(() => ({
  attributes: { exclude: ['password'] }, // exclude field sensitif
}))
export class User extends Model {
  @PrimaryKey
  @Column({ type: DataType.BIGINT, autoIncrement: true, primaryKey: true })
  id: number;

  @Column(DataType.STRING)
  name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  optional_field: string;
}
```

**Aturan:**
- Semua entity wajib `paranoid: true` (soft delete via `deleted_at`).
- Timestamp fields: `created_at`, `updated_at`, `deleted_at`.
- Nama tabel & kolom: **snake_case**.
- Field sensitif (password) di-exclude dari `@DefaultScope`.
- `PrimaryKey` selalu `BIGINT` + `autoIncrement`.

---

## 8. DTO

DTO adalah plain class, **tanpa decorator** (dekorasi ada di Joi schema):

```typescript
// update-user.dto.ts
export class UpdateUserDto {
  name: string;
  role: number;
}

// change-password.dto.ts
export class ChangePasswordDto {
  old_password: string;
  new_password: string;
}
```

---

## 9. Validasi dengan Joi

### Request body (`validations/requests/`)

```typescript
// update-user.request.ts
export const updateUserSchema = Joi.object({
  name: Joi.string().required(),
  role: Joi.number().optional().default(0).valid(...allowedValues),
  is_active: Joi.boolean().optional().default(true),
});
```

### Param / Route param (`validations/params/`)

Param schema me-resolve **langsung ke entity model** (bukan hanya validasi ID):

```typescript
// user-id.param.ts
export const userIdParamSchema = Joi.number()
  .required()
  .external(async (value) => {
    const user = await User.findByPk(value);
    if (!user) {
      throw new Joi.ValidationError(
        'any.invalid-user-id',
        [{ message: 'user not found', path: ['id'], type: 'any.invalid-user-id', context: { key: 'id', label: 'id', value } }],
        value,
      );
    }
    return user; // kembalikan entity, bukan ID!
  });
```

### Custom uniqueness check di Joi (gunakan `JoiException.handle`):

```typescript
email: Joi.string().required().external(async (value, helper) => {
  const exists = await Model.findOne({ where: { email: value } });
  if (exists) throw JoiException.handle('Email already exists', helper);
  return value;
}),
```

### Pipe yang digunakan:

| Pipe                      | Dipakai di       | Throws                      |
| ------------------------- | ---------------- | --------------------------- |
| `JoiValidationPipe`       | `@Body()`        | `UnprocessableEntityException` |
| `JoiValidationParamPipe`  | `@Param()`       | `NotFoundException`         |

---

## 10. Enum

```typescript
// user-role.enum.ts
enum UserRoleEnum {
  USER = 0,
  ADMIN = 1,
}

// label helper
export const getUserRoleEnumLabel = (role: UserRoleEnum): string => { ... };

// list helper (untuk dipakai di Joi schema)
export const getUserRoleEnums = () => [{ id: 0, name: 'User' }, { id: 1, name: 'Admin' }];

export default UserRoleEnum;
```

---

## 11. Auth & Security

### Guards

```typescript
@UseGuards(JwtAuthGuard)   // untuk endpoint yang butuh login
@UseGuards(LocalAuthGuard) // untuk endpoint login (username/password)
```

### Strategies

- **LocalStrategy** → memvalidasi username/password via `AuthService.validateUser()`.
- **JwtStrategy** → extract Bearer token, kembalikan user via `AuthService.validateJwt(id)`.

### Password Hashing (Bun runtime)

```typescript
// Hash
const hashed = await Bun.password.hash(plainText, { algorithm: 'bcrypt', cost: 10 });

// Verify (normalisasi prefix $2y$ / $2a$ → $2b$)
const isValid = await Bun.password.verify(
  plainText,
  stored.replace(/\$2y\$|\$2a\$/, '$2b$'),
);
```

### JWT

- Secret: `SECRET_KEY` dari `.env`
- Expiry: `1y`
- Token dikirim via `Authorization: Bearer <token>`

---

## 12. QueryBuilderHelper — Fitur Query Otomatis

Semua endpoint `GET` list menggunakan `QueryBuilderHelper`:

```typescript
const { count, data } = await new QueryBuilderHelper(this.model, query).getResult();
```

Query param yang didukung secara otomatis:

| Query Param          | Fungsi                              |
| -------------------- | ----------------------------------- |
| `page`               | Halaman (default: 1)                |
| `limit`              | Item per halaman (default: 20)      |
| `order_by`           | Nama kolom untuk sort               |
| `direction`          | `ASC` / `DESC`                      |
| `q`                  | Full-text search (LIKE)             |
| `filter_date_field`  | Nama kolom tanggal untuk filter     |
| `filter_date_start`  | Tanggal awal filter                 |
| `filter_date_end`    | Tanggal akhir filter                |
| `filter_range_field` | Nama kolom numerik untuk filter     |
| `filter_range_start` | Nilai minimum filter                |
| `filter_range_end`   | Nilai maksimum filter               |
| `[field_name]`       | Filter exact match kolom apapun     |

Chainable methods tambahan:

```typescript
new QueryBuilderHelper(model, query)
  .load('relation1', 'relation1.child')  // eager loading
  .where({ is_active: true })            // extra condition
  .options({ paranoid: false })          // extra Sequelize options
  .setSubQuery(false)                    // manual subquery control
  .getResult();
```

---

## 13. Upload File (S3)

```typescript
const s3Helper = new S3Helper();

// Upload
const result = await s3Helper.uploadFile(file, 'folder/path', 'public-read');
const imageUrl = new URL(result.Location);
// simpan: imageUrl.pathname.substring(1) → file_path
// simpan: imageUrl.href → url

// Delete
await s3Helper.deleteFile(user.file_path);
```

- Upload via `FileInterceptor('file')` dari `@nestjs/platform-express`.
- Field yang disimpan ke entity: `file_path` (path S3) dan `url` (full URL).

---

## 14. Database Config

- Driver: MySQL (default) — dikonfigurasi via `.env`
- `synchronize: true` → auto-migrate saat development
- Query log: semua query **non-SELECT** dicatat ke `src/logs/query.log`
- Timestamp format log: `Y-MM-DD-HH-mm-ss`

### Environment variables:

```env
DB_DRIVER=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=
SECRET_KEY=your_secret_key
```

---

## 15. Router Config

Semua route didaftarkan di `src/cores/configs/router.config.ts`:

```typescript
export default RouterModule.register([
  {
    path: '/api/v1',
    children: [
      { path: 'auth', module: AuthModule },
      { path: 'users', module: UserModule },
      // tambah route baru di sini
    ],
  },
]);
```

Dan module yang bersangkutan didaftarkan juga di `app.module.ts` di array `imports`.

---

## 16. Checklist Membuat Feature Baru

- [ ] Buat folder `src/features/[feature-name]/`
- [ ] Buat `[feature].entity.ts` di subfolder `entities/`
- [ ] Buat `[feature].module.ts` — import `SequelizeModule.forFeature([Entity])`
- [ ] Buat `[feature].service.ts` — inject `ResponseHelper`, `Sequelize`, `@InjectModel`
- [ ] Buat `[feature].controller.ts` — gunakan `@Controller()` tanpa path
- [ ] Buat DTO di subfolder `dto/`
- [ ] Buat Joi schema di `validations/requests/` dan `validations/params/`
- [ ] Daftarkan route di `router.config.ts`
- [ ] Daftarkan module di `app.module.ts`
