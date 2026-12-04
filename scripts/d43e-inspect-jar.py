"""Read-only, targeted class-file inspection of the pinned cached emulator JAR.

No Java execution, decompiler download, network request or repository import.
Print method bytecode offsets and resolve constant-pool references.
"""
import hashlib
import struct
import sys
import zipfile

jar = sys.argv[1]
with open(jar, "rb") as stream:
    digest = hashlib.sha256(stream.read()).hexdigest()
assert digest == "9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c"
print("JAR SHA-256:", digest)
archive = zipfile.ZipFile(jar)
targets = {
    "io/gapi/emulators/grpc/GrpcServer.class": {"<init>", "start"},
    "com/google/cloud/datastore/emulator/firestore/CloudFirestore.class": {
        "start", "buildGrpcServer", "findOpenPort"
    },
}
names = {
    0: "nop", 1: "aconst_null", 2: "iconst_m1", 3: "iconst_0", 4: "iconst_1",
    5: "iconst_2", 6: "iconst_3", 7: "iconst_4", 8: "iconst_5", 16: "bipush",
    17: "sipush", 18: "ldc", 19: "ldc_w", 20: "ldc2_w", 21: "iload", 25: "aload",
    26: "iload_0", 27: "iload_1", 28: "iload_2", 29: "iload_3", 42: "aload_0",
    43: "aload_1", 44: "aload_2", 45: "aload_3", 54: "istore", 58: "astore",
    59: "istore_0", 60: "istore_1", 61: "istore_2", 62: "istore_3",
    75: "astore_0", 76: "astore_1", 77: "astore_2", 78: "astore_3",
    87: "pop", 89: "dup", 153: "ifeq", 154: "ifne", 167: "goto", 172: "ireturn",
    176: "areturn", 177: "return", 178: "getstatic", 179: "putstatic", 180: "getfield",
    181: "putfield", 182: "invokevirtual", 183: "invokespecial", 184: "invokestatic",
    185: "invokeinterface", 186: "invokedynamic", 187: "new", 188: "newarray",
    189: "anewarray", 190: "arraylength", 191: "athrow", 192: "checkcast",
    193: "instanceof", 198: "ifnull", 199: "ifnonnull",
}
# JVM instruction operand widths; unsupported variable-width instructions fail closed.
widths = {op: 1 for op in [16, 18, *range(21, 26), *range(54, 59), 169, 188]}
widths.update({op: 2 for op in [17, 19, 20, 132, *range(153, 169), *range(178, 185), 187, 189, 192, 193, 198, 199]})
widths.update({185: 4, 186: 4, 197: 3, 200: 4, 201: 4})
refs = {19, 20, *range(178, 188), 189, 192, 193, 197}

for path, selected in targets.items():
    data = archive.read(path)
    print("\nCLASS", path, "SHA-256", hashlib.sha256(data).hexdigest())
    assert data[:4] == b"\xca\xfe\xba\xbe"
    pos = 8

    def u2():
        global pos
        value = struct.unpack_from(">H", data, pos)[0]
        pos += 2
        return value

    count = u2()
    pool = [None] * count
    index = 1
    while index < count:
        tag = data[pos]
        pos += 1
        if tag == 1:
            length = u2()
            pool[index] = data[pos:pos + length].decode("utf-8", "replace")
            pos += length
        elif tag in (3, 4):
            pool[index] = struct.unpack_from(">i", data, pos)[0]
            pos += 4
        elif tag in (5, 6):
            pos += 8
            index += 1
        elif tag in (7, 8, 16, 19, 20):
            pool[index] = (tag, u2())
        elif tag in (9, 10, 11, 12, 17, 18):
            pool[index] = (tag, u2(), u2())
        elif tag == 15:
            kind = data[pos]
            pos += 1
            pool[index] = (tag, kind, u2())
        else:
            raise ValueError(f"Unsupported constant tag {tag}")
        index += 1

    def resolve(index):
        value = pool[index]
        if not isinstance(value, tuple):
            return str(value)
        if value[0] in (7, 8, 16, 19, 20):
            return resolve(value[1])
        if value[0] in (9, 10, 11, 12):
            return resolve(value[1]) + "." + resolve(value[2])
        return repr(value)

    def attributes():
        global pos
        result = {}
        for _ in range(u2()):
            name = pool[u2()]
            length = struct.unpack_from(">I", data, pos)[0]
            pos += 4
            result[name] = data[pos:pos + length]
            pos += length
        return result

    pos += 6  # access flags, this class, superclass
    for _ in range(u2()):
        pos += 2
    for _ in range(u2()):
        pos += 6
        attributes()
    for _ in range(u2()):
        flags, name, descriptor = u2(), pool[u2()], pool[u2()]
        attrs = attributes()
        if name not in selected or "Code" not in attrs:
            continue
        print("\nMETHOD", name, descriptor)
        code_attr = attrs["Code"]
        size = struct.unpack_from(">I", code_attr, 4)[0]
        code = code_attr[8:8 + size]
        offset = 0
        while offset < len(code):
            opcode = code[offset]
            assert opcode not in (170, 171, 196), "Variable-width opcode not supported"
            width = widths.get(opcode, 0)
            operands = code[offset + 1:offset + 1 + width]
            detail = operands.hex()
            if opcode == 18:
                detail += " " + resolve(operands[0])
            elif opcode in refs:
                detail += " " + resolve(struct.unpack_from(">H", operands)[0])
            print(f"{offset:04d}: {names.get(opcode, f'op_{opcode:02x}'):20s} {detail}")
            offset += 1 + width
        assert offset == len(code)
